import type { WeaponPlatform } from '../types/exam';

export type PistolZoneId =
  | 'muzzle_safe'
  | 'magazine'
  | 'slide'
  | 'chamber'
  | 'safety'
  | 'trigger_hazard';

export type ShotgunZoneId =
  | 'muzzle_safe'
  | 'magazine_tube'
  | 'action_slide'
  | 'chamber'
  | 'safety'
  | 'trigger_hazard';

export type ManipulationZoneId = PistolZoneId | ShotgunZoneId;

export interface ProtocolStep {
  order: number;
  zoneId: ManipulationZoneId;
  shortLabel: string;
  title: string;
  instruction: string;
  completionNote: string;
  stateKey: 'safeDirection' | 'feedCleared' | 'actionOpen' | 'chamberChecked' | 'safetyEngaged';
  stateLabel: string;
  stateValueDone: string;
  stateValuePending: string;
}

export interface WeaponProtocol {
  platform: WeaponPlatform;
  title: string;
  subtitle: string;
  technicalNote: string;
  steps: ProtocolStep[];
  zoneLabels: Record<string, string>;
  outOfOrderHints: Record<string, string>;
  triggerHazardMessage: string;
}

export const MANIPULATION_PROTOCOLS: Record<WeaponPlatform, WeaponProtocol> = {
  pistol: {
    platform: 'pistol',
    title: 'Pistola semiautomática',
    subtitle: 'Protocolo estándar de despeje e inspección (arma corta)',
    technicalNote:
      'Esquema instructivo no operativo. El dedo índice debe permanecer fuera del guardamonte durante toda la secuencia.',
    zoneLabels: {
      muzzle_safe: 'Dirección segura (boca de cañón)',
      magazine: 'Cacerina / cargador',
      slide: 'Corredera y retén',
      chamber: 'Recámara y ventana expulsora',
      safety: 'Seguro manual',
      trigger_hazard: 'Disparador (zona prohibida)',
    },
    triggerHazardMessage:
      'Contacto indebido con el disparador durante la verificación de seguridad. Esta acción constituye una falta crítica inmediata.',
    outOfOrderHints: {
      magazine:
        'Primero debe orientar la boca del cañón hacia una dirección segura antes de manipular la cacerina.',
      slide:
        'No retraiga la corredera sin haber orientado el arma en dirección segura y retirado previamente la cacerina.',
      chamber:
        'La recámara solo puede inspeccionarse después de retirar la cacerina y fijar la corredera abierta.',
      safety:
        'El seguro manual y la presentación como arma despejada corresponden al paso final, tras confirmar recámara vacía.',
    },
    steps: [
      {
        order: 1,
        zoneId: 'muzzle_safe',
        shortLabel: 'Dirección segura',
        title: 'Orientar en dirección segura',
        instruction:
          'Dirija la boca del cañón hacia el tubo de descarga o sector seguro designado, manteniendo el dedo fuera del guardamonte.',
        completionNote: 'Boca del cañón orientada al sector seguro.',
        stateKey: 'safeDirection',
        stateLabel: 'Dirección segura',
        stateValueDone: 'Confirmada',
        stateValuePending: 'Pendiente',
      },
      {
        order: 2,
        zoneId: 'magazine',
        shortLabel: 'Retirar cacerina',
        title: 'Retirar cacerina (cargador)',
        instruction:
          'Presione el retén de cacerina y extraiga completamente el cargador para interrumpir la alimentación.',
        completionNote: 'Cacerina extraída y separada del arma.',
        stateKey: 'feedCleared',
        stateLabel: 'Cacerina',
        stateValueDone: 'Retirada',
        stateValuePending: 'Colocada',
      },
      {
        order: 3,
        zoneId: 'slide',
        shortLabel: 'Fijar corredera',
        title: 'Retraer corredera y fijar abierta',
        instruction:
          'Desplace la corredera completamente hacia atrás y accione el retén de corredera para mantener la ventana expulsora abierta.',
        completionNote: 'Corredera retraída y bloqueada abierta.',
        stateKey: 'actionOpen',
        stateLabel: 'Corredera',
        stateValueDone: 'Abierta / fija',
        stateValuePending: 'Cerrada',
      },
      {
        order: 4,
        zoneId: 'chamber',
        shortLabel: 'Inspeccionar recámara',
        title: 'Inspección visual y táctil de recámara',
        instruction:
          'Verifique visual y táctilmente la recámara, el bloque de cierre y la rampa de alimentación para confirmar ausencia de cartuchos.',
        completionNote: 'Recámara despejada (inspección visual y táctil).',
        stateKey: 'chamberChecked',
        stateLabel: 'Recámara',
        stateValueDone: 'Verificada vacía',
        stateValuePending: 'Sin verificar',
      },
      {
        order: 5,
        zoneId: 'safety',
        shortLabel: 'Seguro y presentación',
        title: 'Aplicar seguro y presentar despejada',
        instruction:
          'Active el seguro manual (si el diseño lo incluye) y presente el arma en dirección segura, con la corredera abierta y sin cacerina.',
        completionNote: 'Seguro activado. Pistola presentada despejada.',
        stateKey: 'safetyEngaged',
        stateLabel: 'Seguro / condición',
        stateValueDone: 'Aplicado · Despejada',
        stateValuePending: 'Sin presentar',
      },
    ],
  },
  shotgun: {
    platform: 'shotgun',
    title: 'Escopeta (arma larga)',
    subtitle: 'Protocolo estándar de despeje e inspección (tubo almacén / acción)',
    technicalNote:
      'Esquema instructivo no operativo aplicable a escopetas de repetición y referencia para verificación de báscula o cerrojo.',
    zoneLabels: {
      muzzle_safe: 'Dirección segura (boca de cañón)',
      magazine_tube: 'Tubo almacén y alimentador',
      action_slide: 'Acción / guardamano o báscula',
      chamber: 'Recámara y ventana de expulsión',
      safety: 'Seguro transversal',
      trigger_hazard: 'Disparador (zona prohibida)',
    },
    triggerHazardMessage:
      'Contacto indebido con el disparador durante la inspección de escopeta. Esta acción constituye una falta crítica inmediata.',
    outOfOrderHints: {
      magazine_tube:
        'Primero debe asegurar la dirección de la boca del cañón hacia un sector seguro antes de revisar el tubo almacén.',
      action_slide:
        'Antes de abrir la acción o el cerrojo, oriente el cañón en dirección segura y verifique el tubo almacén / alimentador.',
      chamber:
        'La recámara solo puede inspeccionarse después de verificar el alimentador y abrir completamente la acción.',
      safety:
        'El seguro y la presentación despejada se ejecutan al concluir la inspección visual y táctil de recámara y tubo almacén.',
    },
    steps: [
      {
        order: 1,
        zoneId: 'muzzle_safe',
        shortLabel: 'Dirección segura',
        title: 'Orientar en dirección segura',
        instruction:
          'Mantenga el cañón orientado hacia una zona segura o espaldón autorizado, con el dedo índice fuera del guardamonte.',
        completionNote: 'Boca del cañón orientada al sector seguro.',
        stateKey: 'safeDirection',
        stateLabel: 'Dirección segura',
        stateValueDone: 'Confirmada',
        stateValuePending: 'Pendiente',
      },
      {
        order: 2,
        zoneId: 'magazine_tube',
        shortLabel: 'Tubo almacén',
        title: 'Verificar tubo almacén / alimentador',
        instruction:
          'Compruebe la compuerta de carga inferior y el tubo almacén para asegurar que no queden cartuchos alojados antes de ciclar.',
        completionNote: 'Tubo almacén y elevador verificados vacíos.',
        stateKey: 'feedCleared',
        stateLabel: 'Tubo almacén',
        stateValueDone: 'Sin cartuchos',
        stateValuePending: 'Sin verificar',
      },
      {
        order: 3,
        zoneId: 'action_slide',
        shortLabel: 'Abrir acción',
        title: 'Abrir acción / cerrojo o báscula',
        instruction:
          'Desplace el guardamano (o libere el cerrojo/báscula según mecanismo) completamente hacia atrás para abrir la recámara.',
        completionNote: 'Acción abierta y mantenida en posición de inspección.',
        stateKey: 'actionOpen',
        stateLabel: 'Acción / cierre',
        stateValueDone: 'Abierta',
        stateValuePending: 'Cerrada',
      },
      {
        order: 4,
        zoneId: 'chamber',
        shortLabel: 'Inspeccionar recámara',
        title: 'Inspección visual y táctil de recámara',
        instruction:
          'Inspeccione visual y táctilmente el interior de la recámara y la rampa del elevador a través de la ventana de expulsión.',
        completionNote: 'Recámara y elevador verificados despejados.',
        stateKey: 'chamberChecked',
        stateLabel: 'Recámara',
        stateValueDone: 'Verificada vacía',
        stateValuePending: 'Sin verificar',
      },
      {
        order: 5,
        zoneId: 'safety',
        shortLabel: 'Seguro y presentación',
        title: 'Aplicar seguro y presentar despejada',
        instruction:
          'Active el seguro transversal (de espiga/botón) y presente la escopeta con la acción abierta, orientada en dirección segura.',
        completionNote: 'Seguro activado. Escopeta presentada despejada.',
        stateKey: 'safetyEngaged',
        stateLabel: 'Seguro / condición',
        stateValueDone: 'Aplicado · Despejada',
        stateValuePending: 'Sin presentar',
      },
    ],
  },
};
