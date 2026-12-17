import grpc

import employee_pb2
import employee_pb2_grpc


channel = grpc.insecure_channel("localhost:50051")

stub = employee_pb2_grpc.EmployeeServiceStub(channel)

request = employee_pb2.AddRequest(
    a=20,
    b=30
)

response = stub.Add(request, timeout=5)

print("Result:", response.result)
