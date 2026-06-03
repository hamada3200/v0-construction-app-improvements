'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ProjectForm } from '@/components/project-form'
import { 
  Building2, 
  Plus, 
  ClipboardList, 
  Camera, 
  FileText,
  ArrowRight,
  HardHat
} from 'lucide-react'

export default function HomePage() {
  const [showCreate, setShowCreate] = useState(false)

  const features = [
    {
      icon: Building2,
      title: 'Gestion de Projets',
      description: 'Organisez vos chantiers par projet avec toutes les informations clés.',
    },
    {
      icon: ClipboardList,
      title: 'Suivi des Observations',
      description: 'Documentez les défauts, incidents et points de contrôle.',
    },
    {
      icon: Camera,
      title: 'Photos Avant/Après',
      description: 'Capturez et comparez les états avant et après intervention.',
    },
    {
      icon: FileText,
      title: 'Rapports PDF',
      description: 'Générez des rapports professionnels pour vos clients.',
    },
  ]

  return (
    <div className="max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="py-12 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
            <HardHat className="h-10 w-10 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4 text-balance">
          Suivi de Chantier
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
          Gérez vos projets de construction, suivez les observations et générez 
          des rapports professionnels en toute simplicité.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => setShowCreate(true)}>
            <Plus className="mr-2 h-5 w-5" />
            Nouveau projet
          </Button>
          <Link href="/projects">
            <Button size="lg" variant="outline">
              Voir les projets
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12">
        <h2 className="text-2xl font-semibold text-center mb-8">Fonctionnalités</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <Card key={feature.title}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-12">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-semibold mb-4">Prêt à commencer ?</h2>
            <p className="text-muted-foreground mb-6">
              Créez votre premier projet et commencez à suivre vos chantiers dès maintenant.
            </p>
            <Button size="lg" onClick={() => setShowCreate(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Créer un projet
            </Button>
          </CardContent>
        </Card>
      </section>

      <ProjectForm open={showCreate} onOpenChange={setShowCreate} />
    </div>
  )
}
