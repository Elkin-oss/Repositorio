import { Category, CurrencyCode, FinanceState, Jar, Tag, Transaction } from '../types/finance';

export const CURRENCIES: Array<{
  code: CurrencyCode;
  label: string;
  symbol: string;
  locale: string;
  decimals: number;
}> = [
  { code: 'USD', label: 'Dólar (USD)', symbol: '$', locale: 'es-US', decimals: 2 },
  { code: 'COP', label: 'Peso Colombiano (COP)', symbol: '$', locale: 'es-CO', decimals: 0 },
  { code: 'MXN', label: 'Peso Mexicano (MXN)', symbol: '$', locale: 'es-MX', decimals: 2 },
  { code: 'EUR', label: 'Euro (EUR)', symbol: '€', locale: 'es-ES', decimals: 2 },
  { code: 'PEN', label: 'Sol Peruano (PEN)', symbol: 'S/', locale: 'es-PE', decimals: 2 },
  { code: 'ARS', label: 'Peso Argentino (ARS)', symbol: '$', locale: 'es-AR', decimals: 0 },
  { code: 'CLP', label: 'Peso Chileno (CLP)', symbol: '$', locale: 'es-CL', decimals: 0 },
];

export const JAR_COLOR_OPTIONS = [
  { id: 'cyan', hex: '#22D3EE', label: 'Cian' },
  { id: 'sky', hex: '#38BDF8', label: 'Azul cielo' },
  { id: 'blue', hex: '#3B82F6', label: 'Cobalto' },
  { id: 'indigo', hex: '#6366F1', label: 'Índigo' },
  { id: 'violet', hex: '#8B5CF6', label: 'Violeta' },
  { id: 'fuchsia', hex: '#D946EF', label: 'Orquídea' },
];

export const DEFAULT_JARS: Jar[] = [
  {
    id: 'nec',
    code: 'NEC',
    name: 'Necesidades Básicas',
    percentage: 55,
    defaultPercentage: 55,
    description: 'Vivienda, alimentación, servicios públicos, transporte, salud y obligaciones esenciales del mes.',
    color: '#22D3EE',
  },
  {
    id: 'ffa',
    code: 'FFA',
    name: 'Libertad Financiera',
    percentage: 10,
    defaultPercentage: 10,
    description: 'Capital exclusivo para inversiones y activos que generan ingresos pasivos. Nunca se gasta.',
    color: '#3B82F6',
  },
  {
    id: 'ltss',
    code: 'LTSS',
    name: 'Ahorro a Largo Plazo',
    percentage: 10,
    defaultPercentage: 10,
    description: 'Fondo de emergencias, compras importantes planificadas, viajes grandes o proyectos futuros.',
    color: '#6366F1',
  },
  {
    id: 'edu',
    code: 'EDU',
    name: 'Educación',
    percentage: 10,
    defaultPercentage: 10,
    description: 'Libros, cursos, mentorías, seminarios y herramientas que aumentan tu capacidad de generar valor.',
    color: '#8B5CF6',
  },
  {
    id: 'play',
    code: 'PLAY',
    name: 'Diversión y Ocio',
    percentage: 10,
    defaultPercentage: 10,
    description: 'Disfrute personal sin culpa: restaurantes, cine, escapadas o gustos que nutren tu bienestar.',
    color: '#C026D3',
  },
  {
    id: 'give',
    code: 'GIVE',
    name: 'Donación',
    percentage: 5,
    defaultPercentage: 5,
    description: 'Aportes solidarios, diezmos, regalos significativos y apoyo a causas o personas.',
    color: '#E879F9',
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-salario', name: 'Salario / Honorarios', type: 'income' },
  { id: 'cat-freelance', name: 'Proyectos Independientes', type: 'income' },
  { id: 'cat-dividendos', name: 'Rendimientos e Inversiones', type: 'income', defaultJarId: 'ffa' },
  { id: 'cat-vivienda', name: 'Vivienda y Servicios', type: 'expense', defaultJarId: 'nec' },
  { id: 'cat-mercado', name: 'Alimentación y Mercado', type: 'expense', defaultJarId: 'nec' },
  { id: 'cat-transporte', name: 'Transporte y Movilidad', type: 'expense', defaultJarId: 'nec' },
  { id: 'cat-inversion', name: 'Compra de Activos / ETF', type: 'expense', defaultJarId: 'ffa' },
  { id: 'cat-ahorro', name: 'Reserva de Emergencia', type: 'expense', defaultJarId: 'ltss' },
  { id: 'cat-cursos', name: 'Cursos y Libros', type: 'expense', defaultJarId: 'edu' },
  { id: 'cat-salidas', name: 'Restaurantes y Salidas', type: 'expense', defaultJarId: 'play' },
  { id: 'cat-aporte', name: 'Donaciones y Regalos', type: 'expense', defaultJarId: 'give' },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-recurrente', name: 'recurrente' },
  { id: 'tag-transferencia', name: 'transferencia' },
  { id: 'tag-tarjeta', name: 'tarjeta' },
  { id: 'tag-efectivo', name: 'efectivo' },
  { id: 'tag-hogar', name: 'hogar' },
  { id: 'tag-crecimiento', name: 'crecimiento' },
];

function computeAllocations(amount: number, jars: Jar[]) {
  return jars.map((jar) => ({
    jarId: jar.id,
    percentage: jar.percentage,
    amount: Math.round(((amount * jar.percentage) / 100) * 100) / 100,
  }));
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function createSampleTransactions(jars: Jar[]): Transaction[] {
  return [
    {
      id: 'tx-1',
      date: daysAgo(12),
      type: 'income',
      amount: 2400,
      description: 'Pago quincenal de nómina',
      notes: 'Distribución automática según el método de los 6 tarros.',
      categoryId: 'cat-salario',
      tagIds: ['tag-recurrente', 'tag-transferencia'],
      distributionMode: 'auto',
      allocations: computeAllocations(2400, jars),
      createdAt: Date.now() - 12 * 86400000,
    },
    {
      id: 'tx-2',
      date: daysAgo(10),
      type: 'expense',
      amount: 680,
      description: 'Arriendo y administración mensual',
      notes: 'Transferencia bancaria al propietario.',
      categoryId: 'cat-vivienda',
      tagIds: ['tag-recurrente', 'tag-hogar', 'tag-transferencia'],
      jarId: 'nec',
      createdAt: Date.now() - 10 * 86400000,
    },
    {
      id: 'tx-3',
      date: daysAgo(8),
      type: 'expense',
      amount: 195,
      description: 'Mercado semanal y víveres',
      notes: 'Frutas, verduras y despensa básica.',
      categoryId: 'cat-mercado',
      tagIds: ['tag-hogar', 'tag-tarjeta'],
      jarId: 'nec',
      createdAt: Date.now() - 8 * 86400000,
    },
    {
      id: 'tx-4',
      date: daysAgo(6),
      type: 'expense',
      amount: 85,
      description: 'Curso de finanzas e inversión indexada',
      notes: 'Formación continua del mes.',
      categoryId: 'cat-cursos',
      tagIds: ['tag-crecimiento', 'tag-tarjeta'],
      jarId: 'edu',
      createdAt: Date.now() - 6 * 86400000,
    },
    {
      id: 'tx-5',
      date: daysAgo(4),
      type: 'income',
      amount: 600,
      description: 'Consultoría independiente',
      notes: 'Repartido automáticamente en los 6 tarros.',
      categoryId: 'cat-freelance',
      tagIds: ['tag-transferencia'],
      distributionMode: 'auto',
      allocations: computeAllocations(600, jars),
      createdAt: Date.now() - 4 * 86400000,
    },
    {
      id: 'tx-6',
      date: daysAgo(3),
      type: 'expense',
      amount: 72,
      description: 'Cena de fin de semana',
      notes: 'Disfrute del mes con presupuesto asignado.',
      categoryId: 'cat-salidas',
      tagIds: ['tag-tarjeta'],
      jarId: 'play',
      createdAt: Date.now() - 3 * 86400000,
    },
    {
      id: 'tx-7',
      date: daysAgo(1),
      type: 'expense',
      amount: 60,
      description: 'Aporte a fundación educativa local',
      notes: 'Contribución mensual programada.',
      categoryId: 'cat-aporte',
      tagIds: ['tag-recurrente', 'tag-transferencia'],
      jarId: 'give',
      createdAt: Date.now() - 1 * 86400000,
    },
  ];
}

export function createInitialState(): FinanceState {
  const jars = DEFAULT_JARS.map((j) => ({ ...j }));
  return {
    jars,
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    tags: DEFAULT_TAGS.map((t) => ({ ...t })),
    transactions: createSampleTransactions(jars),
    currency: 'USD',
  };
}

export const METHOD_BENEFITS = [
  {
    number: '01',
    title: 'Claridad inmediata sobre cada peso o dólar',
    description:
      'Al asignar un destino exacto apenas recibes un ingreso, eliminas la incertidumbre de cuánto puedes gastar y cuánto debes conservar.',
  },
  {
    number: '02',
    title: 'Disfrute consciente sin remordimiento',
    description:
      'El tarro de Diversión (10%) te permite darte gustos cada mes sin sabotear tus ahorros ni sentir culpa al gastar.',
  },
  {
    number: '03',
    title: 'Construcción constante de patrimonio',
    description:
      'El tarro de Libertad Financiera se destina exclusivamente a activos e inversiones; con el tiempo, sus rendimientos pagan tu estilo de vida.',
  },
  {
    number: '04',
    title: 'Hábito por encima de la cantidad',
    description:
      'T. Harv Eker enfatiza que administrar bien montos pequeños entrena tu disciplina para manejar montos grandes con solvencia.',
  },
  {
    number: '05',
    title: 'Resiliencia frente a imprevistos y metas grandes',
    description:
      'Separar el ahorro a largo plazo evita endeudarte cuando surgen emergencias, viajes o renovaciones importantes.',
  },
  {
    number: '06',
    title: 'Crecimiento intelectual y mentalidad de abundancia',
    description:
      'Destinar porcentajes fijos a Educación y Donación fortalece tu capacidad de generar ingresos y tu sentido de propósito.',
  },
];

export const METHOD_PRINCIPLES = [
  {
    title: 'Divide cada ingreso el mismo día que llega',
    detail: 'No esperes a fin de mes para ver qué sobra. Reparte primero en los 6 tarros y vive dentro de los límites de Necesidades Básicas.',
  },
  {
    title: 'Nunca gastes el capital de Libertad Financiera',
    detail: 'Ese tarro es tu "gansa de los huevos de oro": solo se utiliza para comprar o construir activos que generen retornos futuros.',
  },
  {
    title: 'Adapta los porcentajes a tu etapa actual',
    detail: 'Si hoy tus necesidades superan el 55%, puedes ajustar los porcentajes temporalmente (por ejemplo 65/10/10/5/5/5) e ir optimizándolos mes a mes.',
  },
  {
    title: 'Registra cada movimiento en tu Libro Diario',
    detail: 'Anotar tus gastos por categoría y etiqueta te muestra con datos reales dónde optimizar sin sacrificar lo que valoras.',
  },
];
