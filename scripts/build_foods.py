#!/usr/bin/env python3
"""Builds src/data/foods.json.

INCAP values are read from the text of the TCA PDF (pdftotext -layout tca.pdf tca.txt).
USDA values are SR Legacy entries from api.nal.usda.gov, per 100 g.
Household measure weights are approximations, not part of either source.

Usage: python3 scripts/build_foods.py path/to/tca.txt
"""
import json
import re
import sys

# code | name shown | expected words in INCAP name | category | portions (label:grams) | aliases
INCAP = """
14052|Tortilla de maíz|TORTILLA DE MAÍZ BLANCO, C/CAL|Cereales y pan|tortilla:50|
14057|Tortilla de maicillo|TORTILLA DE MAICILLO|Cereales y pan|tortilla:50|sorgo
14033|Pan francés salvadoreño|PAN FRANCÉS DE EL SALVADOR|Cereales y pan|unidad:50|
14024|Pan dulce salvadoreño|PAN DULCE DE EL SALVADOR|Antojitos y postres|unidad:60|
14043|Semita|PAN SEMITA|Antojitos y postres|porción:60|
14014|Quesadilla salvadoreña|QUESADILLA|Antojitos y postres|porción:60|
14021|Pan de rodaja blanco|PAN BLANCO, DE RODAJA|Cereales y pan|rodaja:28|pan de molde,sandwich
14040|Pan integral de rodaja|PAN INTEGRAL, DE RODAJA|Cereales y pan|rodaja:30|
14002|Galleta María|TIPO MARIA|Antojitos y postres|galleta:6|
14010|Galleta de soda|GALLETAS DE SODA, C/SAL|Cereales y pan|galleta:7|
13016|Corn Flakes|CORN FLAKES|Cereales y pan|taza:30|cereal,hojuelas de maiz
13015|Choco Krispies|CHOCO KRISPIES|Cereales y pan|taza:40|cereal
13018|Froot Loops|FROOT LOOPS|Cereales y pan|taza:30|cereal
13019|Granola|GRANOLA|Cereales y pan|cucharada:8,taza:110|cereal
13008|Avena en hojuelas (seca)|AVENA EN HOJUELAS|Cereales y pan|cucharada:6,taza:80|mosh
13055|Masa de maíz blanco|MASA HUMEDA, DE MAÍZ BLANCO|Cereales y pan|porción:80|
13039|Harina de trigo|HARINA DE TRIGO ENRIQUECIDA, TODO USO|Cereales y pan|taza:125|
9035|Frijoles rojos cocidos|FRIJOL ROJO, COCIDO|Frijoles|cucharada:20,taza:180|frijol de seda,frijoles enteros
2002|Huevo entero (sin aceite)|HUEVO DE GALLINA, ENTERO, CRUDO|Huevos y lácteos|huevo:50|
2004|Clara de huevo|CLARA FRESCA|Huevos y lácteos|clara:33|
1015|Leche entera|ÍNTEGRA, FLUIDA|Huevos y lácteos|vaso:240|
1010|Leche semidescremada|SEMIDESCREMADA (2% GRASA), FLUIDA|Huevos y lácteos|vaso:240|
1046|Leche descremada|DESCREMADA C/VIT A, FLUIDA|Huevos y lácteos|vaso:240|
1009|Leche condensada|CONDENSADA|Huevos y lácteos|cucharada:20|
1014|Leche evaporada|EVAPORADA|Huevos y lácteos|cucharada:16,taza:250|
1041|Yogur natural entero|YOGURT, LECHE ÍNTEGRA, NATURAL|Huevos y lácteos|vaso:170|yogurt
1040|Yogur natural descremado|YOGURT, LECHE DESCREMADA, NATURAL|Huevos y lácteos|vaso:170|yogurt
1029|Queso fresco|QUESO BLANCO FRESCO, LECHE ÍNTEGRA|Huevos y lácteos|rodaja:30|
1031|Queso fresco descremado|QUESO BLANCO FRESCO, LECHE DESCREMADA|Huevos y lácteos|rodaja:30|
1027|Cuajada|CUAJADA|Huevos y lácteos|cucharada:20,porción:50|
1043|Quesillo|QUESILLO|Huevos y lácteos|porción:40|queso para pupusas
1028|Queso duro (seco)|QUESO DURO|Huevos y lácteos|cucharada:8,trozo:30|
1024|Queso cottage|COTTAGE, C/CREMA|Huevos y lácteos|taza:220|requeson
1001|Crema espesa|CREMA, ESPESA|Huevos y lácteos|cucharada:15|crema salvadoreña
1002|Crema rala|CREMA, RALA|Huevos y lácteos|cucharada:15|
3039|Pechuga de pollo cocida o asada (sin piel)|PECHUGA S/PIEL, COCIDA|Carnes y pescado|porción:120|pollo a la plancha
3040|Pechuga de pollo frita (sin piel)|PECHUGA S/PIEL, FRITA|Carnes y pescado|porción:120|
3036|Muslo de pollo cocido (sin piel)|MUSLO S/PIEL, COCIDO|Carnes y pescado|muslo:80|pierna
3033|Muslo de pollo cocido (con piel)|MUSLO C/PIEL, COCIDO|Carnes y pescado|muslo:90|pierna,gallina
3021|Pollo frito (con piel)|CARNE C/PIEL, FRITA|Carnes y pescado|pieza:110|
5024|Carne de res cocida|RES, CARNE SEMIMAGRA, COCIDA|Carnes y pescado|porción:100|
5023|Carne de res asada|RES, CARNE SEMIMAGRA, ASADA|Carnes y pescado|porción:100|bistec,carne asada
4027|Cerdo magro cocido|CERDO, CARNE MAGRA, COCIDA|Carnes y pescado|porción:100|lomo de cerdo
4024|Cerdo cocido (semimagro)|CERDO, CARNE SEMIMAGRA, COCIDA|Carnes y pescado|porción:100|
4012|Chicharrón|CHICHARRONES|Carnes y pescado|porción:50|
8020|Atún en agua (escurrido)|ATÚN ENLATADO C/AGUA|Carnes y pescado|lata:100|
8019|Atún en aceite (escurrido)|ATÚN ENLATADO C/ACEITE|Carnes y pescado|lata:100|
8057|Tilapia asada|TILAPIA, ASADA|Carnes y pescado|filete:120|pescado
8053|Camarones cocidos|CAMARÓN, COCIDO|Carnes y pescado|porción:100|
7032|Jamón de pavo bajo en grasa|JAMÓN DE PAVO, AHUMADO|Carnes y pescado|rodaja:25|
7024|Salchicha de pollo|SALCHICHA DE POLLO|Carnes y pescado|unidad:45|
7004|Chorizo|CHORIZO DE CERDO Y RES|Carnes y pescado|unidad:60|
16009|Aceite vegetal (soya)|ACEITE VEGETAL, DE SOYA|Grasas y extras|cucharadita:5,cucharada:14|
16015|Mantequilla|MANTEQUILLA C/SAL|Grasas y extras|cucharadita:5|
16025|Margarina suave|MARGARINA SUAVE C/SAL|Grasas y extras|cucharadita:5|
11005|Aguacate|AGUACATE|Verduras|cuarto:50,unidad:200|
16017|Mantequilla de maní|MANTEQUILLA DE MANÍ|Grasas y extras|cucharada:16|
10010|Maní tostado sin sal|TOSTADO, S/SAL|Grasas y extras|puñado:30|cacahuate
15001|Azúcar blanca|AZÚCAR BLANCA, GRANULADA|Grasas y extras|cucharadita:4,cucharada:12|
15024|Miel de abeja|MIEL DE ABEJAS|Grasas y extras|cucharada:21|
11157|Tomate|TOMATE ROJO|Verduras|unidad:100|
11036|Cebolla|CEBOLLA, CABEZA|Verduras|unidad:100|
11060|Chile verde|CHILE DULCE, VERDE|Verduras|unidad:80|pimiento
11150|Repollo crudo|REPOLLO/COL COMUN, CRUDO|Verduras|taza:80|
11170|Zanahoria|ZANAHORIA S/CÁSCARA, CRUDA|Verduras|unidad:70|
11138|Pepino|PEPINO/COJOMBRO|Verduras|unidad:200|
11105|Lechuga|LECHUGA ARREPOLLADA|Verduras|taza:55|
11108|Loroco|LOROCO|Verduras|cucharada:8,taza:60|
11068|Chipilín|CHIPILIN, HOJAS|Verduras|taza:40|
11048|Güisquil cocido|GUISQUIL/PATASTE, COCIDO|Verduras|unidad:200,taza:130|chayote
11072|Ejotes cocidos|EJOTES/VAINICAS, COCIDOS|Verduras|taza:125|
11131|Papa cocida|PAPAS S/CÁSCARA, COCIDAS|Verduras|unidad:120|
11167|Yuca (cruda)|YUCA O MANDIOCA, RAÍZ|Verduras|trozo:100|
11076|Elote cocido|DULCE, COCIDO|Verduras|unidad:100|maiz
12010|Guineo (banano)|BANANO/GUINEO, MADURO|Frutas|unidad:100|
12130|Plátano maduro (sin freír)|PLÁTANO MADURO|Frutas|unidad:160|
12112|Papaya|PAPAYA/LECHOSA MADURA, PULPA|Frutas|taza:145|
12134|Sandía|SANDIA|Frutas|taza:150|
12096|Melón|CANTALOUPE|Frutas|taza:160|
12080|Mango maduro|MANGO MADURO|Frutas|unidad:200,taza:165|
12159|Piña|PIÑA, TODA VARIEDAD|Frutas|taza:165|
12042|Fresas|FRESA O FRUTILLA|Frutas|taza:150|
12086|Manzana|IMPORTADA, C/CÁSCARA|Frutas|unidad:150|
12105|Naranja|NARANJA DULCE, FRUTA|Frutas|unidad:130|
12106|Jugo de naranja natural|NARANJA DULCE, JUGO NATURAL|Bebidas|vaso:240|
17040|Café negro sin azúcar|MOLIDO, PREPARADO|Bebidas|taza:240|
17016|Gaseosa (sabores)|NO COLAS|Bebidas|vaso:240,lata:355|soda
17017|Gaseosa de cola|TIPO COLAS C/CAFÉINA|Bebidas|vaso:240,lata:355|coca
17020|Gaseosa de cola dietética|DIETETICA TIPO COLAS|Bebidas|lata:355|zero,light
17030|Horchata de morro|HORCHATA C/MORRO|Bebidas|vaso:240|
17004|Atol shuco|ATOL SHUCO|Bebidas|taza:240|
14047|Tamalito de elote o maíz simple|TAMALITO DE MAÍZ, SIMPLE|Antojitos y postres|unidad:100|
21081|Tamal de cerdo|TAMAL DE CERDO (GUATEMALA)|Antojitos y postres|unidad:200|tamal de gallina,tamal de pollo
18020|Pastel simple (magdalena)|MAGDALENA|Antojitos y postres|porción:80|queque
"""

# fdcId | name | kcal, protein, fat, carbs | category | portions | aliases
USDA = """
168878|Arroz blanco cocido|130,2.69,0.28,28.2|Cereales y pan|cucharada:15,taza:160|
171794|Carne molida de res 90/10 cocida|230,28.4,12.0,0.0|Carnes y pescado|porción:100|
170894|Yogur griego natural sin grasa|59,10.2,0.39,3.6|Huevos y lácteos|vaso:170|yogurt
173180|Proteína en polvo (whey)|352,78.1,1.56,6.25|Grasas y extras|medida:30|suero,proteina
173423|Huevo frito|196,13.6,14.8,0.83|Huevos y lácteos|huevo:50|estrellado
173424|Huevo duro|155,12.6,10.6,1.12|Huevos y lácteos|huevo:50|huevo cocido
"""


def portions(text):
    return [{'label': l, 'grams': int(g)} for l, g in (p.split(':') for p in text.split(','))]


def parse_incap(path):
    num = r'(\d+(?:\.\d+)?)'
    row = re.compile(r'^\s*(\d{4,5})\s+(\S.*?)\s{2,}' + r'\s+'.join([num] * 5) + r'(?=\s|$)')
    rows = {}
    for line in open(path, encoding='utf-8'):
        m = row.match(line)
        if m:
            code, name, _water, kcal, protein, fat, carbs = m.groups()
            rows.setdefault(code, (name, float(kcal), float(protein), float(fat), float(carbs)))
    return rows


def food(fid, name, category, kcal, protein, fat, carbs, portion_text, aliases, source, source_id):
    item = {
        'id': fid, 'name': name, 'category': category,
        'per100': {'kcal': kcal, 'protein': protein, 'carbs': carbs, 'fat': fat},
        'portions': portions(portion_text), 'source': source, 'sourceId': source_id,
    }
    if aliases:
        item['aliases'] = aliases.split(',')
    return item


def main():
    rows = parse_incap(sys.argv[1])
    foods, problems = [], []
    for line in INCAP.strip().splitlines():
        code, name, expected, category, portion_text, aliases = line.split('|')
        if code not in rows or expected not in rows[code][0]:
            problems.append(f'{code} {name}: no coincide ({rows.get(code, ("sin fila",))[0]})')
            continue
        _, kcal, protein, fat, carbs = rows[code]
        foods.append(food(f'incap:{code}', name, category, kcal, protein, fat, carbs, portion_text, aliases, 'INCAP', code))
    for line in USDA.strip().splitlines():
        fdc, name, values, category, portion_text, aliases = line.split('|')
        kcal, protein, fat, carbs = map(float, values.split(','))
        foods.append(food(f'usda:{fdc}', name, category, kcal, protein, fat, carbs, portion_text, aliases, 'USDA FoodData Central', fdc))

    for f in foods:
        m = f['per100']
        estimated = 4 * m['protein'] + 4 * m['carbs'] + 9 * m['fat']
        if abs(estimated - m['kcal']) > max(25, 0.18 * m['kcal']):
            problems.append(f"{f['id']} {f['name']}: {m['kcal']} kcal pero los macros dan {estimated:.0f}")

    for p in problems:
        print('REVISAR', p)
    with open('src/data/foods.json', 'w', encoding='utf-8') as out:
        out.write('[\n' + ',\n'.join(json.dumps(f, ensure_ascii=False) for f in foods) + '\n]\n')
    print(len(foods), 'alimentos')


if __name__ == '__main__':
    main()
