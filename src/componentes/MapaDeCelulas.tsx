import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import type { Ponto } from '../lib/grupos'

/*
  Mapa (OpenStreetMap) com um círculo por célula, no ponto aproximado do bairro, nunca na casa.
  Carregado só quando a seção aparece, para não pesar a abertura do site.
  Também serve no painel para marcar o ponto de uma célula (aoMarcar).
*/

export type Marcador = { id: string; nome: string; ponto: Ponto; fechada?: boolean }

const cor = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim() || '#1d4a35'

export default function MapaDeCelulas({
  marcadores,
  voce,
  selecionada,
  aoEscolher,
  aoMarcar,
  centro,
  rotulo = 'Mapa das células',
}: {
  marcadores: Marcador[]
  voce?: Ponto
  selecionada?: string
  aoEscolher?: (id: string) => void
  aoMarcar?: (p: Ponto) => void
  centro?: Ponto
  rotulo?: string
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<L.Map | null>(null)
  const camada = useRef<L.LayerGroup | null>(null)
  const aoMarcarRef = useRef(aoMarcar)
  const aoEscolherRef = useRef(aoEscolher)
  useEffect(() => {
    aoMarcarRef.current = aoMarcar
    aoEscolherRef.current = aoEscolher
  })

  useEffect(() => {
    if (!caixa.current) return
    const m = L.map(caixa.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m)
    m.on('click', (e) => aoMarcarRef.current?.([Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5))]))
    camada.current = L.layerGroup().addTo(m)
    mapa.current = m
    return () => {
      m.remove()
      mapa.current = null
    }
  }, [])

  useEffect(() => {
    const m = mapa.current
    const c = camada.current
    if (!m || !c) return
    c.clearLayers()
    const primaria = cor('--primaria')
    const pontos: L.LatLngExpression[] = []
    for (const g of marcadores) {
      const ativo = g.id === selecionada
      L.circle(g.ponto, { radius: 350, color: primaria, weight: ativo ? 3 : 1.5, fillColor: primaria, fillOpacity: ativo ? 0.35 : g.fechada ? 0.06 : 0.16, dashArray: g.fechada ? '4 4' : undefined })
        .bindTooltip(g.nome, { direction: 'top', permanent: ativo })
        .on('click', () => aoEscolherRef.current?.(g.id))
        .addTo(c)
      pontos.push(g.ponto)
    }
    if (voce) {
      L.circleMarker(voce, { radius: 8, color: '#ffffff', weight: 3, fillColor: cor('--acento'), fillOpacity: 1 }).bindTooltip('Você', { direction: 'top' }).addTo(c)
      pontos.push(voce)
    }
    const sel = marcadores.find((g) => g.id === selecionada)
    if (sel && voce) m.fitBounds(L.latLngBounds([sel.ponto, voce]), { padding: [48, 48], maxZoom: 15 })
    else if (sel) m.setView(sel.ponto, 15)
    else if (pontos.length > 1) m.fitBounds(L.latLngBounds(pontos), { padding: [40, 40], maxZoom: 15 })
    else m.setView(pontos[0] ?? centro ?? [-16.6869, -49.2648], 14)
  }, [marcadores, voce, selecionada, centro])

  return <div ref={caixa} role="region" aria-label={rotulo} className="relative z-0 h-full min-h-72 w-full overflow-hidden rounded-cartao border border-linha bg-superficie-2" />
}
