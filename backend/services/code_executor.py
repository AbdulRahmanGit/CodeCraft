import docker
import asyncio
import tempfile
import os
import json
from typing import Dict, Any, List, Optional
from datetime import datetime
import subprocess
import signal

class CodeExecutor:
    def __init__(self):
        self.docker_client = None
        self.containers = {}
        self.timeout = 30  # seconds
        self._docker_available = None
    
    def _get_docker_client(self):
        """Lazy initialization of Docker client"""
        if self._docker_available is None:
            try:
                self.docker_client = docker.from_env()
                self._docker_available = True
            except Exception as e:
                print(f"⚠️  Docker not available: {e}")
                self._docker_available = False
                self.docker_client = None
        return self.docker_client
        
    async def execute_code(self, code: str, language: str, test_cases: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        """
        Execute code in a sandboxed Docker container
        """
        execution_id = f"exec_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{os.getpid()}"
        
        try:
            # Get language configuration
            lang_config = self._get_language_config(language)
            if not lang_config:
                return {
                    "status": "error",
                    "error": f"Unsupported language: {language}",
                    "execution_time": 0
                }
            
            # Create temporary file for code
            with tempfile.NamedTemporaryFile(mode='w', suffix=lang_config['extension'], delete=False) as f:
                f.write(code)
                code_file = f.name
            
            # Prepare test cases
            test_inputs = []
            if test_cases:
                for test in test_cases:
                    test_inputs.append(test.get('input', ''))
            
            # Execute in container
            result = await self._run_in_container(
                execution_id,
                lang_config,
                code_file,
                test_inputs
            )
            
            # Clean up
            os.unlink(code_file)
            
            return result
            
        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "execution_time": 0
            }
    
    def _get_language_config(self, language: str) -> Optional[Dict[str, Any]]:
        """
        Get configuration for supported languages
        """
        configs = {
            'python': {
                'image': 'python:3.11-slim',
                'extension': '.py',
                'command': 'python',
                'timeout': 30
            },
            'javascript': {
                'image': 'node:18-slim',
                'extension': '.js',
                'command': 'node',
                'timeout': 30
            },
            'typescript': {
                'image': 'node:18-slim',
                'extension': '.ts',
                'command': 'ts-node',
                'timeout': 30,
                'setup': 'npm install -g typescript ts-node'
            },
            'java': {
                'image': 'openjdk:17-slim',
                'extension': '.java',
                'command': 'java',
                'timeout': 60
            },
            'cpp': {
                'image': 'gcc:11',
                'extension': '.cpp',
                'command': 'g++',
                'timeout': 60
            },
            'csharp': {
                'image': 'mcr.microsoft.com/dotnet/sdk:7.0',
                'extension': '.cs',
                'command': 'dotnet',
                'timeout': 60
            },
            'go': {
                'image': 'golang:1.21-alpine',
                'extension': '.go',
                'command': 'go',
                'timeout': 60
            },
            'rust': {
                'image': 'rust:1.75-slim',
                'extension': '.rs',
                'command': 'rustc',
                'timeout': 60
            }
        }
        
        return configs.get(language.lower())
    
    async def _run_in_container(self, execution_id: str, lang_config: Dict[str, Any], code_file: str, test_inputs: List[str]) -> Dict[str, Any]:
        """
        Run code in a Docker container
        """
        start_time = datetime.now()
        
        # Check if Docker is available
        docker_client = self._get_docker_client()
        if not docker_client:
            return {
                "status": "error",
                "error": "Docker is not available on this system",
                "execution_time": (datetime.now() - start_time).total_seconds()
            }
        
        try:
            # Create container
            container = docker_client.containers.run(
                lang_config['image'],
                command=f"sleep {lang_config['timeout'] + 10}",
                detach=True,
                mem_limit='512m',
                cpu_period=100000,
                cpu_quota=50000,  # 50% CPU limit
                network_disabled=True,
                read_only=True,
                tmpfs={'/tmp': 'rw,noexec,nosuid,size=100m'},
                name=f"codecraft_{execution_id}"
            )
            
            self.containers[execution_id] = container
            
            # Copy code file to container
            with open(code_file, 'rb') as f:
                container.put_archive('/tmp/', f.read())
            
            # Execute code based on language
            if lang_config['command'] == 'python':
                exec_result = container.exec_run(
                    f"python /tmp/{os.path.basename(code_file)}"
                )
            elif lang_config['command'] == 'node':
                exec_result = container.exec_run(
                    f"node /tmp/{os.path.basename(code_file)}"
                )
            elif lang_config['command'] == 'ts-node':
                # Install TypeScript and ts-node if needed
                if 'setup' in lang_config:
                    setup_result = container.exec_run(lang_config['setup'])
                    if setup_result.exit_code != 0:
                        return {
                            "status": "error",
                            "error": f"Setup error: {setup_result.output.decode()}",
                            "execution_time": (datetime.now() - start_time).total_seconds()
                        }
                
                exec_result = container.exec_run(
                    f"ts-node /tmp/{os.path.basename(code_file)}"
                )
            elif lang_config['command'] == 'java':
                # Compile and run Java
                compile_result = container.exec_run(
                    f"javac /tmp/{os.path.basename(code_file)}"
                )
                if compile_result.exit_code != 0:
                    return {
                        "status": "error",
                        "error": f"Compilation error: {compile_result.output.decode()}",
                        "execution_time": (datetime.now() - start_time).total_seconds()
                    }
                
                class_name = os.path.basename(code_file).replace('.java', '')
                exec_result = container.exec_run(
                    f"java -cp /tmp {class_name}"
                )
            elif lang_config['command'] == 'g++':
                # Compile and run C++
                output_file = os.path.basename(code_file).replace('.cpp', '')
                compile_result = container.exec_run(
                    f"g++ -o /tmp/{output_file} /tmp/{os.path.basename(code_file)}"
                )
                if compile_result.exit_code != 0:
                    return {
                        "status": "error",
                        "error": f"Compilation error: {compile_result.output.decode()}",
                        "execution_time": (datetime.now() - start_time).total_seconds()
                    }
                
                exec_result = container.exec_run(
                    f"/tmp/{output_file}"
                )
            elif lang_config['command'] == 'dotnet':
                # Compile and run C#
                project_name = "Program"
                # Create a simple project structure
                container.exec_run(f"mkdir -p /tmp/{project_name}")
                container.exec_run(f"cd /tmp/{project_name} && dotnet new console --no-restore")
                
                # Copy our code to Program.cs
                container.exec_run(f"cp /tmp/{os.path.basename(code_file)} /tmp/{project_name}/Program.cs")
                
                # Build and run
                build_result = container.exec_run(f"cd /tmp/{project_name} && dotnet build")
                if build_result.exit_code != 0:
                    return {
                        "status": "error",
                        "error": f"Build error: {build_result.output.decode()}",
                        "execution_time": (datetime.now() - start_time).total_seconds()
                    }
                
                exec_result = container.exec_run(f"cd /tmp/{project_name} && dotnet run")
            elif lang_config['command'] == 'go':
                # Compile and run Go
                # Go needs a proper module structure
                container.exec_run(f"cd /tmp && go mod init main")
                exec_result = container.exec_run(f"cd /tmp && go run {os.path.basename(code_file)}")
            elif lang_config['command'] == 'rustc':
                # Compile and run Rust
                output_file = os.path.basename(code_file).replace('.rs', '')
                compile_result = container.exec_run(
                    f"rustc -o /tmp/{output_file} /tmp/{os.path.basename(code_file)}"
                )
                if compile_result.exit_code != 0:
                    return {
                        "status": "error",
                        "error": f"Compilation error: {compile_result.output.decode()}",
                        "execution_time": (datetime.now() - start_time).total_seconds()
                    }
                
                exec_result = container.exec_run(f"/tmp/{output_file}")
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Process results
            if exec_result.exit_code == 0:
                output = exec_result.output.decode('utf-8', errors='ignore')
                return {
                    "status": "completed",
                    "output": output,
                    "execution_time": execution_time,
                    "memory_used": 0,  # TODO: Get actual memory usage
                    "test_results": self._evaluate_test_cases(output, test_inputs)
                }
            else:
                error_output = exec_result.output.decode('utf-8', errors='ignore')
                return {
                    "status": "error",
                    "error": error_output,
                    "execution_time": execution_time
                }
                
        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "execution_time": (datetime.now() - start_time).total_seconds()
            }
        finally:
            # Clean up container
            if execution_id in self.containers:
                try:
                    self.containers[execution_id].remove(force=True)
                    del self.containers[execution_id]
                except:
                    pass
    
    def _evaluate_test_cases(self, output: str, test_inputs: List[str]) -> List[Dict[str, Any]]:
        """
        Evaluate test cases against output
        """
        results = []
        output_lines = output.strip().split('\n')
        
        for i, test_input in enumerate(test_inputs):
            expected = test_input
            actual = output_lines[i] if i < len(output_lines) else ""
            
            results.append({
                "test_case": i + 1,
                "status": "passed" if actual.strip() == expected.strip() else "failed",
                "output": actual,
                "expected": expected
            })
        
        return results
    
    def cleanup(self):
        """
        Clean up all running containers
        """
        docker_client = self._get_docker_client()
        if not docker_client:
            return
            
        for container in self.containers.values():
            try:
                container.remove(force=True)
            except:
                pass
        self.containers.clear()

# Global executor instance
executor = CodeExecutor() 