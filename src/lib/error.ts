import { ApiResponse } from "@/types/api.type";
import { NextResponse, NextRequest } from "next/server";

export class AppError extends Error {
  status: number;

  constructor(message: string, status: number = 400) {
    super(message);
    this.status = status;
  }
}

export function asyncHandler(
  handler: (...args: any[]) => Promise<Response>,
): (...args: any[]) => Promise<Response> {
  return async (...args: any[]) => {
    try {
      return await handler(...args);
    } catch (error: any) {
      if (
        error?.digest?.startsWith("NEXT_") ||
        error?.digest === "HANGING_PROMISE_REJECTION"
      ) {
        throw error;
      }
      if (error instanceof AppError) {
        return NextResponse.json<ApiResponse>(
          { success: false, message: error.message },
          { status: error.status },
        );
      }
      console.error(error);
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Something went wrong", error },
        { status: 500 },
      );
    }
  };
}
