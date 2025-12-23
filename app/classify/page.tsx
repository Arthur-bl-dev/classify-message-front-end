"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Loader2, Send } from "lucide-react"
import Link from "next/link"

interface Tenant {
  tenant_id: string
  language: string
  phrases: string[]
  labels: string[]
}

interface ClassificationResult {
  classification: string
  confidence?: number
}

export default function ClassifyPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [selectedTenant, setSelectedTenant] = useState<string>("")
  const [message, setMessage] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingTenants, setLoadingTenants] = useState<boolean>(true)
  const [result, setResult] = useState<ClassificationResult | null>(null)

  useEffect(() => {
    fetchTenants()
  }, [])

  const fetchTenants = async () => {
    try {
      setLoadingTenants(true)
      const response = await fetch("https://classify-message-production.up.railway.app/tenants")

      if (!response.ok) {
        throw new Error("Erro ao buscar tenants")
      }

      const data = await response.json()
      setTenants(data)
    } catch (error) {
      alert("Não foi possível carregar os tenants")
    } finally {
      setLoadingTenants(false)
    }
  }

  const handleClassify = async () => {
    if (!selectedTenant || !message.trim()) {
      alert("Selecione um tenant e digite uma mensagem")
      return
    }

    try {
      setLoading(true)
      setResult(null)

      const response = await fetch("https://classify-message-production.up.railway.app/classify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message,
          tenant_id: selectedTenant,
        }),
      })

      if (!response.ok) {
        throw new Error("Erro ao classificar mensagem")
      }

      const data = await response.json()
      setResult(data)

      alert("Mensagem classificada com sucesso")
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível classificar a mensagem",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <Link href="/">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Classificar Mensagem</CardTitle>
              <CardDescription>Selecione um tenant e envie uma mensagem para obter a classificação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="tenant">Tenant</Label>
                <Select value={selectedTenant} onValueChange={setSelectedTenant} disabled={loadingTenants}>
                  <SelectTrigger id="tenant">
                    <SelectValue placeholder={loadingTenants ? "Carregando..." : "Selecione um tenant"} />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.tenant_id} value={tenant.tenant_id}>
                        {tenant.tenant_id} ({tenant.language})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Mensagem</Label>
                <Textarea
                  id="message"
                  placeholder="Digite a mensagem que deseja classificar..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <Button
                onClick={handleClassify}
                disabled={loading || !selectedTenant || !message.trim()}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Classificando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Classificar Mensagem
                  </>
                )}
              </Button>

              {result && (
                <Alert className="bg-primary/5 border-primary">
                  <AlertDescription>
                    <div className="space-y-1">
                      <p className="font-semibold">Resultado da Classificação:</p>
                      <p className="text-lg">
                        <span className="font-bold text-primary">{result.classification}</span>
                        {result.confidence && (
                          <span className="text-sm text-muted-foreground ml-2">
                            (Confiança: {(result.confidence * 100).toFixed(1)}%)
                          </span>
                        )}
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
