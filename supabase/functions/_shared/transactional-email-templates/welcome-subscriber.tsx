/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Hr,
  Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "PuertoCisnes.cl"

interface WelcomeSubscriberProps {
  nombre?: string
}

const WelcomeSubscriberEmail = ({ nombre }: WelcomeSubscriberProps) => (
  <Html lang="es" dir="ltr">
    <Head />
    <Preview>¡Bienvenido/a a {SITE_NAME}!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={h1}>🌿 ¡Bienvenido/a a {SITE_NAME}!</Heading>
        </Section>

        <Text style={text}>
          {nombre ? `Hola ${nombre},` : 'Hola,'}
        </Text>

        <Text style={text}>
          Nos alegra mucho que formes parte de nuestra comunidad. Tu suscripción
          ha sido registrada exitosamente.
        </Text>

        <Text style={highlightText}>
          Prontamente serás contactado/a por el administrador para gestionar
          tu servicio en la página.
        </Text>

        <Hr style={divider} />

        <Text style={text}>
          Mientras tanto, tu establecimiento será visible para los miles de
          visitantes que descubren Puerto Cisnes cada temporada.
        </Text>

        <Text style={footer}>
          Con cariño,{'\n'}El equipo de {SITE_NAME}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeSubscriberEmail,
  subject: `¡Bienvenido/a a ${SITE_NAME}!`,
  displayName: 'Bienvenida suscriptor',
  previewData: { nombre: 'María' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Source Sans 3', Arial, sans-serif" }
const container = { padding: '20px 25px', maxWidth: '580px', margin: '0 auto' }
const headerSection = {
  backgroundColor: '#1a2332',
  padding: '24px 20px',
  borderRadius: '8px 8px 0 0',
  marginBottom: '20px',
}
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#d4c4a8',
  margin: '0',
  fontFamily: "'Playfair Display', Georgia, serif",
}
const text = {
  fontSize: '15px',
  color: '#333333',
  lineHeight: '1.6',
  margin: '0 0 16px',
}
const highlightText = {
  fontSize: '15px',
  color: '#1a2332',
  lineHeight: '1.6',
  margin: '0 0 16px',
  padding: '16px',
  backgroundColor: '#f0ebe3',
  borderLeft: '4px solid #b08d57',
  borderRadius: '4px',
}
const divider = { borderColor: '#e5ddd0', margin: '24px 0' }
const footer = {
  fontSize: '13px',
  color: '#888888',
  margin: '24px 0 0',
  whiteSpace: 'pre-line' as const,
}
