"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CreateTenantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

interface PhraseGroup {
  id: string
  phrases: string
  label: string
}

export function CreateTenantDialog({ open, onOpenChange, onSuccess }: CreateTenantDialogProps) {
  const [tenantId, setTenantId] = useState<string>("")
  const [language, setLanguage] = useState<string>("portuguese")
  const [phraseGroups, setPhraseGroups] = useState<PhraseGroup[]>([{ id: "1", phrases: "", label: "" }])
  const [loading, setLoading] = useState<boolean>(false)

  const addPhraseGroup = () => {
    setPhraseGroups([...phraseGroups, { id: Date.now().toString(), phrases: "", label: "" }])
  }

  const removePhraseGroup = (id: string) => {
    if (phraseGroups.length > 1) {
      setPhraseGroups(phraseGroups.filter((group) => group.id !== id))
    }
  }

  const updatePhraseGroup = (id: string, field: "phrases" | "label", value: string) => {
    setPhraseGroups(phraseGroups.map((group) => (group.id === id ? { ...group, [field]: value } : group)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!tenantId.trim()) {
      alert("Atenção, informe o ID do tenant")
      return
    }

    const allPhrases: string[] = []
    const allLabels: string[] = []

    for (const group of phraseGroups) {
      if (!group.phrases.trim() || !group.label.trim()) {
        alert("Todos os grupos devem ter phrases e label preenchidos")
        return
      }

      const groupPhrases = group.phrases
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p)

      if (groupPhrases.length === 0) {
        alert("Cada grupo deve ter pelo menos uma phrase")
        return
      }

      // Add all phrases from this group with the same label
      groupPhrases.forEach((phrase) => {
        allPhrases.push(phrase)
        allLabels.push(group.label.trim())
      })
    }

    try {
      setLoading(true)

      const response = await fetch("https://classify-message-production.up.railway.app/tenants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tenant_id: tenantId.trim(),
          language: language,
          phrases: allPhrases,
          labels: allLabels,
        }),
      })

      if (!response.ok) {
        throw new Error("Erro ao criar tenant")
      }

      alert("Tenant criado com sucesso")

      setTenantId("")
      setLanguage("portuguese")
      setPhraseGroups([{ id: Date.now().toString(), phrases: "", label: "" }])

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      alert("Não foi possível criar o tenant")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Novo Tenant</DialogTitle>
          <DialogDescription>Configure um novo tenant com phrases e labels correspondentes</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="tenant-id">Tenant ID *</Label>
              <Input
                id="tenant-id"
                placeholder="ex: empresa_xyz"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Idioma</Label>
              <Input
                id="language"
                placeholder="ex: portuguese"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Alert>
              <AlertDescription className="text-sm">
                <strong>Como usar:</strong> Para cada label, adicione múltiplas phrases separadas por vírgula. Exemplo:
                "frase 1, frase 2, frase 3" com label "pergunta"
              </AlertDescription>
            </Alert>

            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Grupos de Phrases e Labels</Label>
              <Button type="button" variant="outline" size="sm" onClick={addPhraseGroup}>
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Grupo
              </Button>
            </div>

            <div className="space-y-4">
              {phraseGroups.map((group, index) => (
                <div key={group.id} className="border rounded-lg p-4 space-y-3 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Grupo {index + 1}</span>
                    {phraseGroups.length > 1 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => removePhraseGroup(group.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`phrases-${group.id}`}>Phrases * (separadas por vírgula)</Label>
                    <Textarea
                      id={`phrases-${group.id}`}
                      placeholder="Qual é o valor do produto X?, Quanto custa o plano mensal?"
                      value={group.phrases}
                      onChange={(e) => updatePhraseGroup(group.id, "phrases", e.target.value)}
                      rows={3}
                      className="resize-none"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      {group.phrases.split(",").filter((p) => p.trim()).length} phrases neste grupo
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`label-${group.id}`}>Label * (aplicada a todas as phrases acima)</Label>
                    <Input
                      id={`label-${group.id}`}
                      placeholder="ex: pergunta"
                      value={group.label}
                      onChange={(e) => updatePhraseGroup(group.id, "label", e.target.value)}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar Tenant"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
