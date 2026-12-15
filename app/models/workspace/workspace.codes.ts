import { Result } from "@/lib/result";

export enum WorkspaceCodes {
  NOT_FOUND = "WORKSPACE_NOT_FOUND",
  NAME_TAKEN = "WORKSPACE_NAME_TAKEN",
  DATABASE_ERROR = "DATABASE_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  CREATION_ERROR = "CREATION_ERROR"
}

export type WorkspaceResult<T> = Result<T, WorkspaceCodes>
