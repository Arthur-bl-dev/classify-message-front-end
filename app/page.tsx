import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare, Users } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-balance">Sistema de Classificação de Mensagens</h1>
          <p className="text-muted-foreground text-lg">
            Gerencie tenants e classifique mensagens com inteligência artificial
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Classificar Mensagens</CardTitle>
              </div>
              <CardDescription>Selecione um tenant e envie mensagens para classificação automática</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/classify">
                <Button className="w-full" size="lg">
                  Acessar Classificação
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Gerenciar Tenants</CardTitle>
              </div>
              <CardDescription>Crie novos tenants, configure phrases e labels para treinamento</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/tenants">
                <Button className="w-full" size="lg" variant="secondary">
                  Gerenciar Tenants
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
