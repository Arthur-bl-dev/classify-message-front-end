"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { CreateTenantDialog } from "@/components/create-tenant-dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"

interface Tenant {
  tenant_id: string
  language: string
  phrases: string[]
  labels: string[]
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false)
  const [tenantToDelete, setTenantToDelete] = useState<string | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState<boolean>(false)

  useEffect(() => {
    fetchTenants()
  }, [])

  const fetchTenants = async () => {
    try {
      setLoading(true)
      const response = await fetch("https://classify-message-production.up.railway.app/tenants")

      if (!response.ok) {
        throw new Error("Erro ao buscar tenants")
      }

      const data = await response.json()
      setTenants(data)
    } catch (error) {
      alert("Não foi possível carregar os tenants")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!tenantToDelete) return

    try {
      const response = await fetch(`https://classify-message-production.up.railway.app/tenants/${tenantToDelete}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Erro ao deletar tenant")
      }

      alert("Tenant deletado com sucesso")

      fetchTenants()
    } catch (error) {
      alert("Não foi possível deletar o tenant")
    } finally {
      setDeleteDialogOpen(false)
      setTenantToDelete(null)
    }
  }

  const openDeleteDialog = (tenantId: string) => {
    setTenantToDelete(tenantId)
    setDeleteDialogOpen(true)
  }

  const getUniqueLabels = (labels: string[]) => {
    return Array.from(new Set(labels))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/">
              <Button variant="ghost">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>

            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Novo Tenant
            </Button>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Gerenciar Tenants</h1>
            <p className="text-muted-foreground">
              Configure tenants com phrases e labels para classificação de mensagens
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Carregando tenants...</p>
            </div>
          ) : tenants.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">Nenhum tenant encontrado</p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeiro Tenant
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {tenants.map((tenant) => (
                <Card key={tenant.tenant_id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{tenant.tenant_id}</CardTitle>
                        <CardDescription className="mt-1">
                          Idioma: {tenant.language} • {tenant.phrases.length} phrases
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(tenant.tenant_id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Labels:</h4>
                        <div className="flex flex-wrap gap-2">
                          {getUniqueLabels(tenant.labels).map((label, idx) => (
                            <Badge key={idx} variant="secondary">
                              {label}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-2">Exemplos de Phrases:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {tenant.phrases.slice(0, 3).map((phrase, idx) => (
                            <li key={idx}>• {phrase}</li>
                          ))}
                          {tenant.phrases.length > 3 && (
                            <li className="italic">... e mais {tenant.phrases.length - 3} phrases</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateTenantDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} onSuccess={fetchTenants} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja deletar o tenant <strong>{tenantToDelete}</strong>? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
