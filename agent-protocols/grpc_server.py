from concurrent import futures

import grpc

import employee_pb2
import employee_pb2_grpc


class EmployeeService(employee_pb2_grpc.EmployeeServiceServicer):

    def Add(self, request, context):

        result = request.a + request.b

        return employee_pb2.AddResponse(
            result=result
        )


def serve():

    server = grpc.server(
        futures.ThreadPoolExecutor(max_workers=10)
    )

    employee_pb2_grpc.add_EmployeeServiceServicer_to_server(
        EmployeeService(),
        server
    )

    server.add_insecure_port("127.0.0.1:50051")

    server.start()

    print("gRPC server running on port 50051")

    server.wait_for_termination()


if __name__ == "__main__":
    serve()
