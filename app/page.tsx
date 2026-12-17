"use client"

import { Container } from "@/components/layout/container"
import { workspaceInsertSchema, type Workspace } from "@/lib/schemas/workspaces"
import { Codes } from "@/lib/codes"
import { ArrowRight, CheckIcon, OrigamiIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { actions } from "@/app/binds.actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend } from "@/components/ui/field"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Spinner } from "@/components/ui/spinner"
import { cookies } from "next/headers"

const LeftSide = Container
const RightSide = Container

const listItems = [
  "Acompanhe candidaturas",
  "Modifique seu currículo com base na vaga",
  "Prepare-se para entrevistas"
]

const WelcomePage = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState<boolean>(true)
  const [workspaceName, setWorkspaceName] = useState<string>("")
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState<boolean>(false)
  const [createError, setCreateError] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      const result = await actions.workspace.getAll()

      if (!result.ok) {
        console.log(result.code)
        return
      }

      setWorkspaces(result.data)

      if (result.data.length > 0) setShowCreateWorkspaceModal(false)
    })()

    return () => {}
  }, [])

  return (
    <Container className="h-full w-full overflow-clip">
      <LeftSide className="relative h-full flex-col w-full p-10 bg-primary text-primary-foreground items-start">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-primary-foreground/10 blur-3xl" />

        <Container className="flex items-center">
          <Container className="size-10 flex items-center justify-center rounded-lg bg-primary-foreground/15">
            <OrigamiIcon className="size-8"/>
          </Container>

          <h1 className="font-bold text-lg ml-4">Nexus</h1>
        </Container>

        <Container className="flex-col flex-1 mt-8 justify-center">
          <h1 className="text-4xl font-bold">Gerencie sua busca por vagas em só lugar!</h1>

          <ul className="mt-6">
            {listItems.map((value, key) => (
              <li key={key} className="flex items-center gap-2.5">
                <span className="flex justify-center items-center size-5 rounded-full bg-primary-foreground/15">
                  <CheckIcon className="size-3"/>
                </span>

                <span className="text-lg">
                  {value}
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </LeftSide>
      <RightSide className="w-full bg-secondary text-secondary-foreground p-10 justify-center items-center">
        {showCreateWorkspaceModal ?
          (
            <Container className="w-full flex-col gap-4">
              <FieldGroup className="gap-1">
                <FieldLegend className="text-3xl! font-bold">Crie um workspace</FieldLegend>
                <FieldDescription className="text-sm! text-muted-foreground">Workspaces permitem agrupar canditadutas e currículos</FieldDescription>
              </FieldGroup>

              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="workspaceName">Nome</FieldLabel>
                  <Input
                    id="workspaceName" placeholder="Ex.: Minhas candidaturas" required
                    onChange={(event) => {
                      setWorkspaceName(event.target.value)
                      setCreateError(null)
                    }}
                    aria-invalid = {createError ? true : false}
                  />
                  {createError && (
                    <FieldDescription>
                      {createError}
                    </FieldDescription>
                  )}
                </Field>

                <Button className="flex items-center" onClick={async () => {
                  const parsed = workspaceInsertSchema.safeParse({
                    name: workspaceName
                  })

                  if (!parsed.success) {
                    setCreateError("Nome do workspace não pode ser vazio")
                    return
                  }

                  setCreateError(null)
                  setIsCreatingWorkspace(true)

                  try {
                    const result = await actions.workspace.create(parsed.data)

                    if (result.ok) {
                      const cookieStore = await cookies()

                      cookieStore.set("WorkspaceId", `${result.data.id}`)

                      setIsCreatingWorkspace(false)
                      setWorkspaceName("")

                      return
                    }

                    switch (result.code) {
                      case Codes.CONFLICT:
                        setCreateError("Já existe um workspace com esse nome.")
                        break
                      case Codes.DATABASE_ERROR:
                        setCreateError("Erro ao acessar o banco. Tente novamente.")
                        break
                      default:
                        setCreateError("Não foi possível criar o workspace.")
                    }
                  } catch {
                    setCreateError("Não foi possível criar o workspace. Tente novamente.")
                  } finally {
                    setShowCreateWorkspaceModal(false)
                  }
                }}>
                  {isCreatingWorkspace ? <Spinner /> : <>
                    Criar workspace

                    <ArrowRight className="size-4"/>
                  </>}
                </Button>
              </FieldGroup>
            </Container>
          )
          :
          (
            <Container className="w-full flex-col gap-4">
              <Container className="flex-col">
                <h1 className="text-2xl font-bold">Selecione um workspace</h1>

                <p className="text-sm text-muted-foreground mt-1">
                  Escolha um workspace para continuar.
                </p>
              </Container>

              <ScrollArea>
                <Container className="flex-col gap-2">
                  {workspaces.map((workspace) => (
                    <Card key={workspace.id} className="cursor-pointer hover:bg-accent hover:shadow-sm rounded-md">
                      <CardHeader className="flex items-center gap-4">
                        <Avatar>
                          <AvatarFallback className="bg-primary font-semibold text-secondary">
                            {workspace.name[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <CardTitle>{workspace.name}</CardTitle>
                      </CardHeader>
                    </Card>
                  ))}
                </Container>
              </ScrollArea>

              <Separator/>

              <Container className="flex-col items-center">
                <p className="text-sm text-muted-foreground">
                  Quer organizar outro conjunto de candidaturas?
                </p>

                <Button className="mt-4 w-full" onClick={() => setShowCreateWorkspaceModal(oldValue => !oldValue)}>
                  Criar novo workspace
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Container>
            </Container>
          )
        }
      </RightSide>
    </Container>
  )
}

export default WelcomePage
