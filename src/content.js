// Todo el texto de la página vive acá: para cambiar un título, un servicio o un caso,
// se edita este archivo y no hace falta tocar los componentes.

export const WHATSAPP = '5493412786280'
export const MAIN_ACTION = 'Pedí una propuesta'

export const nav = [
  { id: 'servicios', label: 'Servicios' },
  { id: 'trabajos', label: 'Trabajos' },
  { id: 'metodo', label: 'Cómo trabajamos' },
  { id: 'preguntas', label: 'Preguntas' },
]

export const hero = {
  // cada frase va en su propia línea (separadas por |); la palabra entre asteriscos va en serif itálica
  sub: 'Marca, redes, foto y video con dron, web y automatización para pymes. Desde Rosario.',
  // crédito de la foto de portada: es una sesión nuestra, lleva al caso
  nota: 'Proyectos desde USD 500 · Respondemos por WhatsApp',
  credito: { text: 'Foto: nuestra sesión para un izakaya', href: '/servicios/fotografia-producto/#caso-izakaya' },
  title: 'Creamos tu *marca*.|Mostramos tus *productos*.|Hacemos que se *vendan*.',
  sticker: { src: '/img/sticker-forreal.webp', w: 640, h: 220 },
  photo: { src: '/img/portada-izakaya.jpg', webp: '/img/portada-izakaya.webp', w: 1400, h: 934, alt: 'Gente en la barra de un izakaya de noche, bajo faroles de papel encendidos' },
}

export const servicios = {
  title: 'Servicios para tu *marca*',
  muted: 'Contratá uno o sumalos todos.',
  items: [
    {
      key: 'branding',
      name: 'Estrategia y branding',
      line: 'Qué decir y cómo verte: logo, colores y piezas de tu marca.',
      img: { src: '/img/servicio-branding.webp', alt: 'Una persona fotografía con el celular una pared con piezas de la marca Viva', pos: '55% 50%' },
    },
    {
      key: 'contenido',
      name: 'Contenido y redes',
      line: 'Planificamos, diseñamos y publicamos tus redes cada mes.',
      img: { src: '/img/servicio-redes-home.webp', alt: 'Un jugador hace su swing frente al simulador de The Golf Room', pos: '50% 40%' },
      sticker: '/img/sticker-video.webp',
    },
    {
      key: 'foto',
      name: 'Fotografía y video',
      line: 'Fotos, video y video con dron para redes, sitios y anuncios.',
      img: { src: '/img/servicio-foto.webp', alt: 'Cámara en un trípode mostrando en pantalla la foto de unas galletitas en un frasco', pos: '50% 50%' },
    },
    {
      key: 'web',
      name: 'Web y ecommerce',
      line: 'Páginas y tiendas online pensadas para vender, y su mantenimiento.',
      img: { src: '/img/servicio-web.webp', alt: 'Manos escribiendo código en una notebook con un sticker de Viva, con una taza bordó en el escritorio', pos: '40% 50%' },
      sticker: '/img/sticker-globo.webp',
    },
    {
      key: 'automatizacion',
      name: 'Automatización',
      line: 'Chatbots de WhatsApp que responden, toman datos y agendan.',
      sticker: '/img/sticker-robot.webp',
      diagram: {
        layout: 'hub',
        alt: 'Un chatbot de WhatsApp conectado con Google Sheets, Gmail y Google Calendar.',
        center: { label: 'Chatbot', icon: 'ui:bot' },
        spokes: [
          { label: 'WhatsApp', icon: 'whatsapp' },
          { label: 'Google Sheets', icon: 'google-sheets' },
          { label: 'Gmail', icon: 'gmail' },
          { label: 'Google Calendar', icon: 'google-calendar' },
        ],
      },
    },
  ],
}

export const manifiesto = {
  label: 'Por qué Viva',
  // una sola palabra fuerte va en <strong>: se ilumina en rosa al pasar por el centro de la pantalla
  before: 'Un solo equipo en Rosario hace tu marca, tus fotos y videos con dron, tu web y tu chatbot de WhatsApp. En vez de coordinar varios proveedores, hablás con una persona del equipo en cada etapa y todo ',
  strong: 'sale con la misma voz',
  after: '.',
  sticker: { src: '/img/sticker-simplify.webp', w: 640, h: 417 },
}

export const trabajos = {
  title: 'Trabajos *recientes*',
  lead: 'Marca, web, contenido y fotografía para pymes de distintos rubros.',
  items: [
    {
      title: 'Awaynt: web',
      caso: 'web-ecommerce#caso-awaynt',
      line: 'La web de una app para Mac: interfaz, demo para probar, precios y descarga.',
      img: { src: '/img/casos/web-awaynt.webp', alt: 'Portada de la web de Awaynt, con el título «Not away.» y el menú de la app', w: 1440, h: 900, posPhone: '8% 40%' },
    },
    {
      title: 'Fotografía gastronómica',
      caso: 'fotografia-producto#caso-izakaya',
      line: 'Producto, ambiente y equipo para cafés, restaurantes y alojamientos.',
      img: { src: '/img/foto-izakaya.webp', alt: 'Cocinero trabajando en la barra de un izakaya iluminado en rojo', w: 1600, h: 1066, posPhone: '58% 50%' },
    },
    {
      title: 'Fundación P3000: web',
      caso: 'web-ecommerce#caso-fundacion-p3000',
      line: 'El sitio de la fundación: propuestas, actividades, blog y contacto.',
      img: { src: '/img/casos/web-p3000-sitio.webp', alt: 'Portada del sitio de Fundación P3000: «Aprender para ser, crear y conectar»', w: 1440, h: 900, posPhone: '10% 40%' },
    },
    {
      title: 'Fundación P3000: identidad',
      caso: 'estrategia-branding#caso-fundacion-p3000',
      line: 'Logo, identidad y piezas de su summit: escenario, credenciales y revista.',
      img: { src: '/img/p3000-3.webp', alt: 'Escenario del summit de Fundación P3000 con la nueva identidad en pantalla', w: 1200, h: 675, posPhone: '50% 50%' },
    },
    {
      title: 'The Golf Room: marca',
      caso: 'estrategia-branding#caso-the-golf-room',
      line: 'Brandbook, merch, redes y vía pública para un golf con simuladores.',
      img: { src: '/img/golf-0.webp', alt: 'Jugador frente al simulador de The Golf Room con el logo proyectado', w: 1200, h: 675, posPhone: '55% 50%' },
    },
  ],

}

export const metodo = {
  title: 'Cómo *trabajamos*, en 4 pasos',
  lead: 'Un proceso por etapas, con una persona del equipo como contacto en cada una.',
  steps: [
    { n: '01', title: 'Escuchamos tu negocio', line: 'Entendemos qué vendés, a quién y qué querés lograr ahora.' },
    { n: '02', title: 'Ordenamos prioridades', line: 'Definimos alcance, equipo, plazos y por dónde empezar.' },
    { n: '03', title: 'Creamos las piezas', line: 'Diseñamos y producimos cada pieza como parte de un mismo sistema.' },
    { n: '04', title: 'Conectamos y medimos', line: 'Publicamos, medimos resultados y ajustamos mes a mes.' },
  ],
}

export const preguntas = {
  title: 'Preguntas *frecuentes*',
  lead: '¿No encontrás tu respuesta? Escribinos y la vemos juntos.',
  items: [
    { q: '¿Puedo contratar un solo servicio?', a: 'Sí. Podés empezar por lo que más necesitás y sumar otros servicios después.' },
    { q: '¿Trabajan por proyecto o por mes?', a: 'Las dos formas. Depende del alcance y de si el trabajo sigue en el tiempo.' },
    { q: '¿Cuánto cuesta un proyecto?', a: 'Los proyectos van de USD 500 a más de USD 5.000 según el alcance. Te pasamos el número exacto en la propuesta.' },
    { q: '¿Trabajan con marcas fuera de Rosario?', a: 'Sí. Trabajamos a distancia con marcas de todo el país y del exterior.' },
    { q: '¿Cómo sé qué servicios necesito?', a: 'No hace falta que llegues con la respuesta: la definimos juntos según tus objetivos.' },
  ],
}

export const propuesta = {
  title: 'Pedí una *propuesta*',
  lead: 'Elegí los servicios y tu rango de inversión. Al enviar se abre WhatsApp con el mensaje listo.',
  hours: 'Te responde alguien del equipo por WhatsApp, de lunes a viernes de 9 a 18.',
  servicios: ['Estrategia y branding', 'Contenido y redes', 'Fotografía y video', 'Video con dron', 'Web y ecommerce', 'Automatización', 'Todavía no lo sé'],
  inversion: ['USD 500–1.000', 'USD 1.000–2.500', 'USD 2.500–5.000', 'Más de USD 5.000', 'A definir'],
}

export const cierre = {
  title: 'Contanos qué necesita tu *marca*',
  line: 'Respondemos por WhatsApp de lunes a viernes, de 9 a 18.',
  lede: 'Agencia de marketing en Rosario.',
  instagram: 'https://www.instagram.com/vivadigital.agencia/',
}
