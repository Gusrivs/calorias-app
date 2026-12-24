import type { MealId } from '../types'

export type MenuMeal = { title: string; items: { foodId: string; grams: number; label: string }[] }
export type MenuDay = { name: string; meals: Record<MealId, MenuMeal> }

export const MENU: MenuDay[] = [
  {
    name: 'Lunes',
    meals: {
      desayuno: {
        title: 'Huevos picados con claras, frijoles, cuajada y tortilla',
        items: [
          { foodId: 'dish:huevos-picados', grams: 135, label: '1 × porción' },
          { foodId: 'incap:2004', grams: 99, label: '3 × clara' },
          { foodId: 'incap:9035', grams: 45, label: '0.25 × taza' },
          { foodId: 'incap:1027', grams: 50, label: '1 × porción' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      almuerzo: {
        title: 'Pollo guisado con arroz y ensalada',
        items: [
          { foodId: 'dish:pollo-guisado', grams: 238, label: '1.25 × porción' },
          { foodId: 'usda:168878', grams: 160, label: '1 × taza' },
          { foodId: 'incap:11105', grams: 110, label: '2 × taza' },
          { foodId: 'incap:11005', grams: 50, label: '1 × cuarto' },
        ],
      },
      refaccion: {
        title: 'Yogur griego con fruta',
        items: [
          { foodId: 'usda:170894', grams: 170, label: '1 × vaso' },
          { foodId: 'incap:12010', grams: 50, label: '0.5 × unidad' },
        ],
      },
      cena: {
        title: 'Casamiento con pollo y queso fresco',
        items: [
          { foodId: 'dish:casamiento', grams: 180, label: '1 × taza' },
          { foodId: 'incap:3039', grams: 90, label: '0.75 × porción' },
          { foodId: 'incap:1031', grams: 30, label: '1 × rodaja' },
        ],
      },
    },
  },
  {
    name: 'Martes',
    meals: {
      desayuno: {
        title: 'Cereal con leche y claras aparte',
        items: [
          { foodId: 'incap:13016', grams: 30, label: '1 × taza' },
          { foodId: 'incap:1046', grams: 180, label: '0.75 × vaso' },
          { foodId: 'usda:173180', grams: 15, label: '0.5 × medida' },
          { foodId: 'incap:2004', grams: 33, label: '1 × clara' },
        ],
      },
      almuerzo: {
        title: 'Carne asada con arroz, curtido y tortilla',
        items: [
          { foodId: 'incap:5023', grams: 150, label: '1.5 × porción' },
          { foodId: 'usda:168878', grams: 120, label: '0.75 × taza' },
          { foodId: 'dish:curtido', grams: 60, label: '1 × porción' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      refaccion: {
        title: 'Atún con galletas de soda',
        items: [
          { foodId: 'incap:8020', grams: 100, label: '1 × lata' },
          { foodId: 'incap:14010', grams: 35, label: '5 × galleta' },
          { foodId: 'incap:11157', grams: 50, label: '0.5 × unidad' },
        ],
      },
      cena: {
        title: 'Pupusas de frijol con queso, curtido y pollo aparte',
        items: [
          { foodId: 'dish:pupusa-frijol-queso', grams: 115, label: '1 × unidad' },
          { foodId: 'dish:curtido', grams: 60, label: '1 × porción' },
          { foodId: 'incap:3039', grams: 150, label: '1.25 × porción' },
        ],
      },
    },
  },
  {
    name: 'Miércoles',
    meals: {
      desayuno: {
        title: 'Desayuno típico: huevo, frijoles volteados, plátano y pan francés',
        items: [
          { foodId: 'usda:173424', grams: 50, label: '1 × huevo' },
          { foodId: 'incap:2004', grams: 165, label: '5 × clara' },
          { foodId: 'dish:frijoles-volteados', grams: 75, label: '3 × cucharada' },
          { foodId: 'dish:platano-frito', grams: 45, label: '0.5 × porción' },
          { foodId: 'incap:14033', grams: 25, label: '0.5 × unidad' },
        ],
      },
      almuerzo: {
        title: 'Sopa de gallina con pechuga extra y tortilla',
        items: [
          { foodId: 'dish:sopa-gallina', grams: 450, label: '1 × plato' },
          { foodId: 'incap:3039', grams: 60, label: '0.5 × porción' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      refaccion: {
        title: 'Yogur griego con fresas',
        items: [
          { foodId: 'usda:170894', grams: 170, label: '1 × vaso' },
          { foodId: 'incap:12042', grams: 75, label: '0.5 × taza' },
        ],
      },
      cena: {
        title: 'Tilapia con ensalada y arroz',
        items: [
          { foodId: 'incap:8057', grams: 180, label: '1.5 × filete' },
          { foodId: 'usda:168878', grams: 120, label: '0.75 × taza' },
          { foodId: 'incap:11072', grams: 62, label: '0.5 × taza' },
          { foodId: 'incap:11170', grams: 35, label: '0.5 × unidad' },
          { foodId: 'incap:16009', grams: 15, label: '3 × cucharadita' },
        ],
      },
    },
  },
  {
    name: 'Jueves',
    meals: {
      desayuno: {
        title: 'Avena con leche, proteína y guineo',
        items: [
          { foodId: 'dish:avena-leche', grams: 270, label: '1 × taza' },
          { foodId: 'usda:173180', grams: 15, label: '0.5 × medida' },
          { foodId: 'incap:12010', grams: 50, label: '0.5 × unidad' },
          { foodId: 'incap:2004', grams: 33, label: '1 × clara' },
        ],
      },
      almuerzo: {
        title: 'Carne molida con verduras, arroz y tortilla',
        items: [
          { foodId: 'dish:carne-molida', grams: 248, label: '1.5 × porción' },
          { foodId: 'usda:168878', grams: 80, label: '0.5 × taza' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      refaccion: {
        title: 'Queso cottage con papaya',
        items: [
          { foodId: 'incap:1024', grams: 165, label: '0.75 × taza' },
          { foodId: 'incap:12112', grams: 145, label: '1 × taza' },
        ],
      },
      cena: {
        title: 'Pollo a la plancha, casamiento y aguacate',
        items: [
          { foodId: 'incap:3039', grams: 150, label: '1.25 × porción' },
          { foodId: 'dish:casamiento', grams: 135, label: '0.75 × taza' },
          { foodId: 'incap:11005', grams: 50, label: '1 × cuarto' },
        ],
      },
    },
  },
  {
    name: 'Viernes',
    meals: {
      desayuno: {
        title: 'Claras con loroco, queso fresco, frijoles y tortilla',
        items: [
          { foodId: 'incap:2004', grams: 132, label: '4 × clara' },
          { foodId: 'incap:2002', grams: 50, label: '1 × huevo' },
          { foodId: 'incap:11108', grams: 15, label: '0.25 × taza' },
          { foodId: 'incap:1029', grams: 30, label: '1 × rodaja' },
          { foodId: 'incap:9035', grams: 45, label: '0.25 × taza' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      almuerzo: {
        title: 'Sopa de res',
        items: [
          { foodId: 'dish:sopa-res', grams: 500, label: '1 × plato' },
          { foodId: 'incap:5024', grams: 50, label: '0.5 × porción' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      refaccion: {
        title: 'Fruta y yogur',
        items: [
          { foodId: 'usda:170894', grams: 170, label: '1 × vaso' },
          { foodId: 'incap:12086', grams: 75, label: '0.5 × unidad' },
        ],
      },
      cena: {
        title: 'Atún con verduras y pan integral',
        items: [
          { foodId: 'incap:8020', grams: 200, label: '2 × lata' },
          { foodId: 'incap:14040', grams: 90, label: '3 × rodaja' },
          { foodId: 'incap:11157', grams: 50, label: '0.5 × unidad' },
          { foodId: 'incap:11005', grams: 50, label: '1 × cuarto' },
        ],
      },
    },
  },
  {
    name: 'Sábado',
    meals: {
      desayuno: {
        title: 'Claras, cuajada y tortilla',
        items: [
          { foodId: 'incap:2004', grams: 165, label: '5 × clara' },
          { foodId: 'incap:1027', grams: 50, label: '1 × porción' },
          { foodId: 'incap:9035', grams: 45, label: '0.25 × taza' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      almuerzo: {
        title: 'Pechuga con arroz guisado y ensalada',
        items: [
          { foodId: 'incap:3039', grams: 210, label: '1.75 × porción' },
          { foodId: 'dish:arroz-guisado', grams: 170, label: '1 × taza' },
          { foodId: 'incap:11105', grams: 110, label: '2 × taza' },
          { foodId: 'incap:11138', grams: 200, label: '1 × unidad' },
        ],
      },
      refaccion: {
        title: 'Yogur griego y melón',
        items: [
          { foodId: 'usda:170894', grams: 170, label: '1 × vaso' },
          { foodId: 'incap:12096', grams: 160, label: '1 × taza' },
        ],
      },
      cena: {
        title: 'Noche de pupusas: revuelta y queso con loroco',
        items: [
          { foodId: 'dish:pupusa-revuelta', grams: 115, label: '1 × unidad' },
          { foodId: 'dish:pupusa-queso-loroco', grams: 110, label: '1 × unidad' },
          { foodId: 'dish:curtido', grams: 120, label: '2 × porción' },
          { foodId: 'incap:3039', grams: 30, label: '0.25 × porción' },
        ],
      },
    },
  },
  {
    name: 'Domingo',
    meals: {
      desayuno: {
        title: 'Huevos picados, frijoles y pan francés',
        items: [
          { foodId: 'dish:huevos-picados', grams: 135, label: '1 × porción' },
          { foodId: 'incap:2004', grams: 66, label: '2 × clara' },
          { foodId: 'incap:9035', grams: 45, label: '0.25 × taza' },
          { foodId: 'incap:14033', grams: 25, label: '0.5 × unidad' },
        ],
      },
      almuerzo: {
        title: 'Almuerzo familiar: pollo asado, arroz, ensalada y tortilla',
        items: [
          { foodId: 'incap:3039', grams: 210, label: '1.75 × porción' },
          { foodId: 'usda:168878', grams: 160, label: '1 × taza' },
          { foodId: 'incap:11105', grams: 55, label: '1 × taza' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
      refaccion: {
        title: 'Postre: una porción de tres leches',
        items: [
          { foodId: 'dish:tres-leches', grams: 125, label: '1 × porción' },
        ],
      },
      cena: {
        title: 'Cena alta en proteína: tilapia o atún con verduras',
        items: [
          { foodId: 'incap:8057', grams: 180, label: '1.5 × filete' },
          { foodId: 'incap:11048', grams: 130, label: '1 × taza' },
          { foodId: 'incap:11170', grams: 35, label: '0.5 × unidad' },
          { foodId: 'incap:14052', grams: 50, label: '1 × tortilla' },
        ],
      },
    },
  },
]
