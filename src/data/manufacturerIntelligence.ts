import { manufacturers } from './manufacturers'
import { componentFamilies } from './componentFamilies'

export type ManufacturerFamilyEvidence = {
  manufacturerId: string
  familyIds: string[]
  sourceUrl: string
  sourceLabel: string
  evidenceLevel: 'portfolio-reference'
  reviewedOn: string
  note: string
}

// Curated discovery relationships based on each manufacturer's published portfolio areas.
// These are portfolio-level references, not part-number-level qualification or proof of current availability.
const mappings: Record<string, string[]> = {
  ti: ['microcontrollers','analog-ics','data-converters','power-management','mosfets','temperature-sensors'],
  infineon: ['microcontrollers','power-management','mosfets','igbt','diodes','tvs','mems-sensors'],
  stmicro: ['microcontrollers','microprocessors','analog-ics','data-converters','power-management','mosfets','diodes','tvs','mems-sensors','temperature-sensors','nfc-rfid'],
  nxp: ['microcontrollers','microprocessors','analog-ics','power-management','mems-sensors','nfc-rfid','rf-front-end'],
  microchip: ['microcontrollers','analog-ics','data-converters','power-management','mosfets','diodes','crystals'],
  onsemi: ['analog-ics','power-management','mosfets','igbt','diodes','tvs','mems-sensors'],
  renesas: ['microcontrollers','microprocessors','analog-ics','data-converters','power-management','mosfets','igbt'],
  adi: ['analog-ics','data-converters','power-management','mems-sensors','temperature-sensors','rf-front-end'],
  amphenol: ['board-connectors','circular-connectors','mems-sensors','rf-front-end'],
  te: ['board-connectors','circular-connectors','relays','switches','temperature-sensors'],
  molex: ['board-connectors','circular-connectors','rf-front-end'],
  yageo: ['resistors','capacitors-ceramic','capacitors-aluminum','capacitors-polymer','inductors','ferrites-emc'],
  murata: ['capacitors-ceramic','inductors','crystals','mems-sensors','rf-front-end','nfc-rfid','ferrites-emc'],
  tdk: ['capacitors-ceramic','capacitors-aluminum','inductors','crystals','mems-sensors','temperature-sensors','ferrites-emc'],
  vishay: ['resistors','capacitors-ceramic','capacitors-aluminum','inductors','mosfets','diodes','tvs','optocouplers','leds'],
  bourns: ['resistors','inductors','tvs','fuses','mems-sensors'],
  littelfuse: ['fuses','tvs','mosfets','diodes','temperature-sensors'],
  panasonic: ['resistors','capacitors-ceramic','capacitors-aluminum','capacitors-polymer','inductors','relays','switches','mems-sensors','temperature-sensors'],
  wuerth: ['inductors','ferrites-emc','board-connectors','circular-connectors'],
  kemet: ['capacitors-ceramic','capacitors-aluminum','capacitors-polymer','inductors'],
  kyocera: ['capacitors-ceramic','capacitors-polymer','board-connectors','rf-front-end','tvs'],
  rohm: ['microcontrollers','analog-ics','power-management','mosfets','igbt','diodes','tvs','leds'],
  toshiba: ['microcontrollers','analog-ics','power-management','mosfets','igbt','diodes','optocouplers'],
  nexperia: ['mosfets','diodes','tvs','fuses'],
  diodes: ['analog-ics','power-management','mosfets','diodes','tvs'],
  osram: ['leds','mems-sensors'],
  broadcom: ['analog-ics','data-converters','rf-front-end','optocouplers','leds'],
  qorvo: ['rf-front-end','nfc-rfid'],
  skyworks: ['rf-front-end'],
  samsung: ['capacitors-ceramic','inductors','leds'],
  jst: ['board-connectors'],
  omron: ['relays','switches','mems-sensors','temperature-sensors'],
  eaton: ['fuses','relays'],
}

export const manufacturerFamilyEvidence: ManufacturerFamilyEvidence[] = manufacturers.flatMap((manufacturer) => {
  const familyIds = mappings[manufacturer.id] ?? []
  if (!familyIds.length) return []
  return [{
    manufacturerId: manufacturer.id,
    familyIds,
    sourceUrl: manufacturer.portfolio,
    sourceLabel: 'Official product portfolio',
    evidenceLevel: 'portfolio-reference' as const,
    reviewedOn: '2026-12-28',
    note: 'Portfolio-level discovery mapping. Open the official catalogue and confirm the exact product family, current offering and target-region availability before qualification or sourcing.'
  }]
})

export const getManufacturerFamilies = (manufacturerId: string) => {
  const mapping = manufacturerFamilyEvidence.find(item => item.manufacturerId === manufacturerId)
  if (!mapping) return []
  return mapping.familyIds
    .map(id => componentFamilies.find(family => family.id === id))
    .filter((family): family is (typeof componentFamilies)[number] => Boolean(family))
}

export const getProfileCompleteness = (manufacturer: (typeof manufacturers)[number]) => {
  const checks = [
    Boolean(manufacturer.name),
    Boolean(manufacturer.country),
    Boolean(manufacturer.description),
    Boolean(manufacturer.website),
    Boolean(manufacturer.portfolio),
    Boolean(manufacturer.categories.length),
    Boolean(manufacturer.tags.length),
    Boolean(manufacturer.headquarters),
  ]
  return Math.round(checks.filter(Boolean).length / checks.length * 100)
}
