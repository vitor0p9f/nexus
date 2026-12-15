import * as userActions from "@/app/models/user/user.actions"
import * as workspaceActions from "@/app/models/workspace/workspace.actions"

export const actions = {
  user: {
    ...userActions,
    delete: userActions.deleteUser
  },
  workspace: {
      ...workspaceActions,
      delete: workspaceActions.deleteWorkspace
  }
}
