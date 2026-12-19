import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const port = Number(process.env.ASIS_PORT ?? 8080);
assert(Number.isInteger(port) && port > 0 && port <= 65535, 'Invalid ASIS_PORT');
const base = `http://127.0.0.1:${port}/ProyectoFinal/api`;
const campaignName = 'Acceso a la salud';
const mail = 'demo@example.org';

async function request(path, data) {
  const response = await fetch(base + path, {
    method: data ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    redirect: 'error',
  });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response.json();
}

async function seed() {
  for (const path of ['/roles', '/usuarios', '/barrios/', '/campanias']) {
    const rows = await request(path);
    assert(Array.isArray(rows) && rows.length === 0, 'Use a fresh local demo database.');
  }
  const role = await request('/roles', { nombre: 'ADMINISTRADOR' });
  const password = randomBytes(16).toString('hex');
  await request('/usuarios', {
    mail, password, name: 'Demo', is_active: true, rolId: role.id,
  });
  const [area] = await request('/barrios/create', {
    nombre: 'Barrio del Parque',
    coordenadas: [
      { latitud: -34.910, longitud: -57.950 },
      { latitud: -34.910, longitud: -57.940 },
      { latitud: -34.920, longitud: -57.940 },
      { latitud: -34.920, longitud: -57.950 },
    ],
  });
  await request('/campanias', {
    name: campaignName, startDate: '2025-04-01', endDate: '2025-04-30', barrioId: area.id,
  });
  console.log(`Demo login: ${mail}\nLocal demo password: ${password}`);
}

async function check() {
  const campaigns = await request('/campanias');
  const campaign = campaigns.find(c => c.name === campaignName);
  assert(campaign, 'Run the seed command first.');
  const people = [{ tipo: 'Consulta', valor: 'Si' }];
  const filter = households => request(`/renglon/filtrar/${campaign.id}`, {
    filtros_vivienda: households, filtros_persona: people,
  });
  const rows = await filter(null);
  const ids = [...new Set(rows.map(r => r.encuesta_id))];
  assert.equal(ids.length, 6, 'Import both example files before checking.');
  assert(rows.every(r => r.tipo === 'PERSONA' && r.vivienda_id != null));
  const charts = await request('/renglon/chart-data', ids);
  const coverage = charts.find(c => c.tipo === 'Cobertura');
  assert.equal(coverage.total, 6);
  assert.deepEqual(Object.fromEntries(coverage.valores.map(v => [v.valor, v.matches])),
    { Publica: 3, 'Obra social': 2, Prepaga: 1 });

  const combined = await filter([{ tipo: 'Agua', valor: 'Red' }]);
  const homes = combined.filter(r => r.tipo === 'VIVIENDA');
  const residents = combined.filter(r => r.tipo === 'PERSONA');
  assert.equal(homes.length, 2);
  assert.equal(residents.length, 4);
  assert(residents.every(r => homes.some(h => h.encuesta_id === r.vivienda_id)));
  console.log('Verified 6 responses, coverage counts and 4 people in 2 matching households.');
}

switch (process.argv[2]) {
  case 'seed': await seed(); break;
  case 'check': await check(); break;
  default: throw new Error('Usage: node examples/demo.mjs seed|check');
}
