/**
 * Explicaciones didácticas oficiales (Ley 30299, D.S. 010-2017-IN, Art. 279-G CP y doctrina técnica)
 * para las 100 preguntas del Balotario Oficial SUCAMEC (OF-01 a OF-65 y VF-01 a VF-35).
 */
export const QUESTION_EXPLANATIONS: Record<string, string> = {
  // Delitos (Art. 279-G Código Penal)
  'OF-01':
    'El Art. 279-G del Código Penal sanciona tanto portar o tener armas sin autorización como traficarlas o prestarlas cuando puedan destinarse a fines ilícitos. Por eso las tres conductas (A, B y C) constituyen delito.',
  'OF-02':
    'El mismo Art. 279-G extiende la pena penal a quien facilita, alquila o presta un arma de fuego evidenciándose la posibilidad de su uso para fines ilícitos. Todas las acciones (A, B y C) están penalizadas.',
  'OF-03':
    'Sin autorización, fabricar, comercializar, modificar, almacenar, usar, portar, traficar y suministrar armas de fuego son conductas típicas sancionadas por el Art. 279-G del Código Penal; todas las alternativas son correctas.',
  'OF-04':
    'El tipo penal del Art. 279-G no solo abarca armas, sino también municiones, accesorios y materiales destinados a su fabricación sin autorización. Por ello A, B y C son correctas.',

  // Infracciones y sanciones (Ley 30299 / D.S. 010-2017-IN)
  'OF-05':
    'El numeral 70.3 de la Ley 30299 faculta a la SUCAMEC a inhabilitar por 2 años a quien reporte dos eventos distintos en un lapso de 2 años, ya sea por pérdida, hurto o robo de arma de fuego.',
  'OF-06':
    'Según el Art. 70.1 de la Ley 30299, toda pérdida, robo o hurto de arma de fuego debe comunicarse obligatoriamente a la SUCAMEC dentro de las 48 horas de ocurrido el hecho.',
  'OF-07':
    'El Art. 20 del Reglamento exige trasladar las armas de deporte y tiro recreativo descargadas, desabastecidas y en embalaje adecuado; incumplirlo es falta grave sancionada con multa y decomiso (A y B).',
  'OF-08':
    'El Art. 37 inc. e) de la Ley 30299 prohíbe portar o usar armas bajo efectos de alcohol, estupefacientes o psicotrópicos. Es falta muy grave sancionada con multa y decomiso (A y B).',
  'OF-09':
    'El Art. 37 inc. h) de la Ley 30299 prohíbe usar un arma distinta a la indicada en la tarjeta de propiedad o licencia; su sanción administrativa es multa y decomiso (C y D).',
  'OF-10':
    'El Art. 37 inc. m) de la Ley 30299 prohíbe silenciadores y dispositivos que oculten o alteren la apariencia o funcionamiento del arma (salvo caza), sancionándose con multa y decomiso.',
  'OF-11':
    'El Art. 37 inc. f) prohíbe portar o usar armas en manifestaciones públicas, espectáculos con afluencia de público y centros de esparcimiento. Se sanciona con multa y decomiso (B y C).',
  'OF-12':
    'Según el Art. 27 del Reglamento, almacenar, exhibir, portar o poseer armas de terceros sin autorización de la SUCAMEC es falta muy grave sancionada con multa y decomiso.',
  'OF-13':
    'El Art. 16.7 del Reglamento sanciona transferir, dar o ceder armas a terceros sin licencia o autorización como falta muy grave, con cancelación de la licencia y decomiso del arma (A y C).',
  'OF-14':
    'El Art. 32 de la Ley 30299 obliga a depositar el arma cuando lo disponga la autoridad competente en el plazo fijado. No cumplirlo conlleva cancelación de la licencia y decomiso del arma (A y C).',
  'OF-15':
    'Portar o usar un arma en una modalidad distinta a la autorizada vulnera el Art. 37 de la Ley y los Arts. 18–23 del Reglamento; la sanción es cancelación de la licencia y decomiso (A y B).',
  'OF-16':
    'Modificar o alterar características identificatorias, cadencia, calibre o potencia del arma (Art. 37 inc. b) es una falta muy grave sancionada con cancelación de la licencia y decomiso.',
  'OF-17':
    'Las armas automáticas o de calibres mayores a los permitidos están prohibidas para uso civil (Art. 16 del Reglamento); se sanciona con cancelación de la licencia y decomiso (A y C).',
  'OF-18':
    'Portar o usar armas con letras o números identificatorios erradicados, borrados o ilegibles (Art. 37 inc. b) es falta muy grave que se sanciona con decomiso y cancelación de la licencia.',
  'OF-19':
    'Portar armas con la cadencia, calibre o potencia alteradas o modificadas (Art. 37 inc. c) constituye falta muy grave sancionada con decomiso y cancelación de la licencia de uso.',
  'OF-20':
    'Poseer, portar o usar armas sin licencia (Art. 37 lit. g y Art. 28 del Reglamento) se sanciona administrativamente con multa y decomiso (no aplica cancelación porque no existe licencia que cancelar).',

  // Medidas de seguridad
  'OF-21':
    'En el hogar las armas nunca deben guardarse listas para disparar ni al alcance de terceros: deben almacenarse descargadas, separadas de la munición y en un lugar seguro bajo llave (C y D).',
  'OF-22':
    'Para prevenir accidentes domésticos, los miembros de la familia deben conocer los riesgos de manipular un arma de fuego; no se les debe dar acceso a la llave ni incentivar su manipulación.',
  'OF-23':
    'Ante el hallazgo de un arma, especialmente los niños deben seguir dos reglas claras: no tocarla (dejarla donde esté) y avisar de inmediato a una persona adulta (A y B).',
  'OF-24':
    'En una pistola semiautomática, el primer paso seguro es apuntar a un lugar seguro y retirar primero la cacerina; así se corta la alimentación antes de accionar la corredera o revisar la recámara.',
  'OF-25':
    'Antes de manipular cualquier tipo de arma, lo primordial es orientar siempre la boca del cañón hacia un lugar seguro donde un disparo accidental no pueda dañar a nadie.',
  'OF-26':
    'En el revólver, ninguna de las opciones listadas (presionar disparador, apuntar a persona, mirar por el cañón o amartillar) es segura; lo primero debe ser orientar a zona segura y abrir el tambor.',
  'OF-27':
    'La pregunta pide la alternativa INCORRECTA: percutar (presionar el disparador) para liberar un cartucho de la recámara es extremadamente peligroso; debe extraerse abriendo la corredera.',
  'OF-28':
    'Para desamartillar un revólver sin efectuar el disparo (apuntando a zona segura), se controla el martillo con el pulgar y se acompaña suavemente hacia adelante junto con el disparador.',

  // Modalidades y licencias
  'OF-29':
    'La normativa permite usar armas largas (como escopetas) bajo la modalidad de defensa personal únicamente cuando el solicitante habita en zona rural, no en zona urbana ni residencial.',
  'OF-30':
    'El Art. 25 del Reglamento de la Ley 30299 establece que en defensa personal se puede portar para uso inmediato hasta setenta (70) municiones.',
  'OF-31':
    'La modalidad de defensa personal corresponde oficialmente a la licencia tipo L1 (L2 es caza, L3 deporte y tiro recreativo, L4 seguridad privada).',
  'OF-32':
    'En defensa personal (L1) es requisito presentar la expresión de motivos conforme al numeral 7.11 del Art. 7 del Reglamento. SERFOR es de caza, el club de tiro es de deporte y Cultura no aplica.',
  'OF-33':
    'La modalidad de caza se identifica oficialmente como licencia tipo L2.',
  'OF-34':
    'Las armas de caza deben trasladarse siempre descargadas, desabastecidas y en un embalaje adecuado. Está prohibido usarlas en el traslado o intercambiarlas con la modalidad de defensa personal.',
  'OF-35':
    'Quien solicita caza deportiva debe gestionar ante SERFOR (o el Gobierno Regional competente) la licencia vigente que acredita su condición de cazador; esta es distinta a la licencia SUCAMEC L2.',
  'OF-36':
    'El reglamento permite el uso de armas de caza en galerías de tiro, áreas rurales/eriazas para calibración o entrenamiento y zonas de cacería autorizadas, trasladándolas siempre descargadas.',
  'OF-37':
    'Para caza se autorizan cartuchos no mayores a 12 GAUGE y cartuchos especiales con sustancia química para conservación de fauna (A y b). Los proyectiles con núcleo de acero están prohibidos.',
  'OF-38':
    'La modalidad de deporte y tiro recreativo corresponde oficialmente a la licencia tipo L3.',
  'OF-39':
    'En la renovación de la licencia de deporte y tiro recreativo (L3) ya no se exige repetir la evaluación teórico-práctica aprobada ante la SUCAMEC, pues ya fue acreditada en la licencia inicial.',
  'OF-40':
    'Las armas de deporte y tiro recreativo (L3) solo pueden trasladarse descargadas, desabastecidas y debidamente embaladas; no pueden usarse durante el traslado ni para defensa personal.',
  'OF-41':
    'No se exige una Resolución del Ministerio de Cultura para tramitar la modalidad de colección ante SUCAMEC; los demás documentos sí son requisitos exigibles.',
  'OF-42':
    'Las armas de colección sí requieren tarjeta de propiedad, pero se exceptúa el requisito del número de identificación para aquellas fabricadas en el año 1898 o antes.',
  'OF-43':
    'El requisito adicional exigido para colección es la Declaración Jurada de efectiva posesión de las armas de su propiedad; no se exige resolución ni constancia del Ministerio de Cultura.',
  'OF-44':
    'Las armas de colección deben permanecer descargadas y con el mecanismo desmontado si su diseño lo permite, y su munición solo puede usarse en galerías o exhibición (A y C). Su porte está prohibido.',
  'OF-45':
    'Las licencias de la modalidad de seguridad privada se conocen oficialmente como licencia tipo L4.',
  'OF-46':
    'En la clasificación de la Ley 30299, la modalidad de colección corresponde a la licencia tipo L6 (mientras que L5 corresponde al servicio individual de seguridad personal - SISPE).',
  'OF-47':
    'En el trámite de renovación de licencia del personal de seguridad (SISPE) ya no debe adjuntarse el requisito de evaluación teórico-práctica.',
  'OF-48':
    'La alternativa incorrecta es exigir el comprobante de pago indicando número de RUC vigente del solicitante como requisito general listado en las demás alternativas oficiales de la licencia SISPE.',
  'OF-49':
    'El Art. 15 de la Ley 30299 habilita al personal de seguridad privada a emplear pistolas, revólveres, escopetas y carabinas conforme a los límites y condiciones de cada servicio.',

  // Escopeta y conocimientos técnicos
  'OF-50':
    'El calibre real de un arma de fuego se mide en el diámetro interior del ánima del cañón (entre campos o estrías), nunca por el diámetro exterior ni por el casquillo.',
  'OF-51':
    'El calibre de escopeta .410 se expresa en centésimas de pulgada (.410 bore ≈ 10,4 mm), no en milímetros. Un cañón de "410 mm" mediría 41 cm de diámetro.',
  'OF-52':
    'Nunca se debe dirigir el cañón hacia una persona aunque esté descargada y siempre se presume cargada (A y B). Trasladar el arma cargada es una falta grave de seguridad.',
  'OF-53':
    'Si se desconoce el funcionamiento de una escopeta, nunca debe manipularse ni mucho menos percutarse para ver si está cargada (A y B).',
  'OF-54':
    'La recomendación práctica estándar tras verificar que la recámara está vacía es ejecutar 3 golpes de seguridad (ciclos completos de verificación mecánica con el cañón en dirección segura).',
  'OF-55':
    'Por sus dimensiones y operación por un solo usuario, la escopeta está clasificada como arma larga e individual (B y C).',
  'OF-56':
    'Las armas automáticas están prohibidas para uso civil; las escopetas autorizadas pueden funcionar de forma semiautomática o tiro por tiro (además de repetición/bombeo).',
  'OF-57':
    'Las escopetas de caza generalmente poseen el ánima lisa (interior del cañón sin estrías) para disparar cartuchos con perdigones.',
  'OF-58':
    'El guardamonte es la pieza curva protectora que rodea el disparador (gatillo) para evitar accionamientos accidentales.',
  'OF-59':
    'La culata cumple una doble función esencial: facilitar el correcto encare y apoyo en el hombro del tirador y ayudar a absorber la fuerza de retroceso (A y B).',
  'OF-60':
    'La cantonera es la pieza situada en el extremo posterior de la culata diseñada para apoyar el arma sobre el hombro o una superficie y amortiguar el retroceso.',
  'OF-61':
    'Las escopetas pueden emplearse bajo las modalidades de defensa personal (en zona rural), seguridad privada y LUASPE; por ello todas las anteriores son correctas.',
  'OF-62':
    'La alternativa incorrecta es "Automático": las armas de fuego de funcionamiento automático (ráfaga) no están autorizadas para uso civil en el Perú.',
  'OF-63':
    'En una escopeta de bombeo (repetición), el ciclo de expulsión y abastecimiento se realiza de manera manual desplazando el guardamano hacia atrás y adelante.',
  'OF-64':
    'En una escopeta tipo bisagra (quiebre), no hay ventana de eyección lateral: se acciona la palanca liberadora para abrir la báscula/recámara y se extrae el casquillo con la mano.',
  'OF-65':
    'En seguridad privada se autorizan escopetas de bombeo o semiautomáticas hasta calibre 12 gauge, exclusivamente para uso fuera del radio urbano (las automáticas y el calibre 10 están prohibidos).',

  // Verdadero o Falso (VF-01 a VF-35)
  'VF-01':
    'Es FALSO porque en el revólver las recámaras no están en la parte anterior del cañón, sino en los alvéolos del tambor o cilindro giratorio.',
  'VF-02':
    'Es VERDADERO: las armas de ánima lisa (sin estrías) ofrecen menor alcance efectivo y precisión a distancia que las de ánima rayada o estriada.',
  'VF-03':
    'Es VERDADERO: toda arma de fuego tiene capacidad potencial de causar la muerte y se clasifica legalmente como arma letal.',
  'VF-04':
    'Es FALSO: la normativa peruana (Ley 30299 y su Reglamento) permite cargadores de pistola de hasta 17 cartuchos, no únicamente 15.',
  'VF-05':
    'Es VERDADERO: el calibre 9x19 mm está permitido en el Perú para la modalidad de defensa personal (L1).',
  'VF-06':
    'Es FALSO: está prohibido usar un arma distinta a la especificada en la tarjeta de propiedad y licencia vigente, incluso portando dichos documentos.',
  'VF-07':
    'Es VERDADERO: en las pistolas semiautomáticas la recámara forma parte de la sección posterior del cañón.',
  'VF-08':
    'Es FALSO: retirar únicamente el cargador no garantiza que el arma esté despejada, pues puede quedar un cartucho alojado en la recámara.',
  'VF-09':
    'Es FALSO: la licencia de defensa personal (L1) solo ampara el arma propia registrada en esa modalidad; no autoriza a portar armas asignadas a seguridad privada (L4).',
  'VF-10':
    'Es FALSO: el revólver se abastece directamente en los alvéolos de su tambor o cilindro, no mediante una cacerina metálica extraíble.',
  'VF-11':
    'Es FALSO: el percutor golpea el fulminante para iniciar el disparo; la pieza encargada de extraer el casquillo es el extractor.',
  'VF-12':
    'Es FALSO: el mantenimiento y limpieza preventiva deben realizarse de forma periódica y después de disparar, no únicamente cuando el arma va a guardarse.',
  'VF-13':
    'Es FALSO: está prohibido por el Art. 37 de la Ley 30299 efectuar modificaciones que alteren las características técnicas, cadencia, calibre o identificación del arma.',
  'VF-14':
    'Es FALSO: solo puede usarse exactamente el arma consignada en la tarjeta de propiedad y licencia correspondiente.',
  'VF-15':
    'Es VERDADERO: el calibre .380 ACP es equivalente métricamente al 9 mm corto (9x17 mm / .380 Auto), por lo que corresponden al mismo cartucho.',
  'VF-16':
    'Es FALSO: el calibre se mide en el diámetro interior del cañón, no en su diámetro exterior.',
  'VF-17':
    'Es VERDADERO: el usuario está legalmente impedido de dar al arma un uso o finalidad distinta a la modalidad autorizada en su licencia.',
  'VF-18':
    'Es VERDADERO: en un arma semiautomática el ciclo de recarga se realiza automáticamente tras cada disparo, pero dispara tiro por tiro (un disparo por cada presión del disparador).',
  'VF-19':
    'Es FALSO: un revólver .38 SPL no es compatible con cartuchos .32 ACP, pues difieren en diámetro, presión y diseño de pestaña/ranura.',
  'VF-20':
    'Es FALSO: las armas de cadencia automática están prohibidas para uso civil en todas las modalidades, incluida deporte y tiro recreativo.',
  'VF-21':
    'Es FALSO: el propio usuario es personalmente responsable de verificar por sí mismo que su arma esté descargada, sin delegar esa comprobación.',
  'VF-22':
    'Es VERDADERO: un cartucho de arma de fuego está integrado por cuatro componentes básicos: bala (proyectil), casquillo (vaina), pólvora (propelente) y fulminante (cápsula iniciadora).',
  'VF-23':
    'Es VERDADERO: mantener el dedo índice fuera del guardamonte y del disparador hasta decidir disparar es una regla fundamental de seguridad.',
  'VF-24':
    'Es FALSO: el cartucho 9x19 mm y el 9x17 mm (.380 ACP) tienen longitudes y especificaciones distintas; no son intercambiables en una pistola 9x19 mm.',
  'VF-25':
    'Es FALSO: el revólver calibre .38 SPL utiliza cartuchos con pestaña de su calibre y no debe disparar cartuchos .380 ACP (de ranura y distinta cota).',
  'VF-26':
    'Es VERDADERO: la normativa permite excepcionalmente el uso de escopetas para defensa personal a usuarios que habiten en zona rural.',
  'VF-27':
    'Es VERDADERO: la diferencia principal entre pistola y revólver reside en su sistema de carga/almacenamiento (cargador/cacerina frente a tambor giratorio).',
  'VF-28':
    'Es FALSO: recortar el cañón de un arma altera su diseño, potencia y ocultabilidad, lo cual está terminantemente prohibido por la Ley 30299.',
  'VF-29':
    'Es FALSO: la normativa prohíbe usar dispositivos láser, miras infrarrojas o de visión nocturna en armas destinadas a defensa personal.',
  'VF-30':
    'Es VERDADERO: en la modalidad de defensa personal (L1) se permite hasta un máximo de dos armas por persona y excepcionalmente tres.',
  'VF-31':
    'Es FALSO: cada licencia autoriza una finalidad específica; no está permitido usar un arma de defensa personal (L1) para la modalidad de caza (L2).',
  'VF-32':
    'Es VERDADERO: portar o usar armas bajo efectos de alcohol o sustancias estupefacientes es una falta muy grave expresamente prohibida por el Art. 37 inc. e).',
  'VF-33':
    'Es VERDADERO: al perder vigencia la licencia queda suspendido el derecho a portar y usar el arma de fuego hasta su renovación.',
  'VF-34':
    'Es FALSO: la excepción para autorizar armas largas en defensa personal aplica únicamente a usuarios que habiten en zona RURAL, nunca en zona urbana.',
  'VF-35':
    'Es FALSO: no se puede usar un arma registrada en la modalidad de caza (L2) en una modalidad distinta como deporte y tiro recreativo (L3).',
};

export function getQuestionExplanation(questionId: string, inlineExplanation?: string): string | null {
  if (inlineExplanation && inlineExplanation.trim().length > 0) {
    return inlineExplanation;
  }
  return QUESTION_EXPLANATIONS[questionId] ?? null;
}
