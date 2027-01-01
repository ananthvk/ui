// Made up, only here to show the parts at work.
export const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
export const requests = [22, 18, 31, 27, 14, 12, 16, 28, 41, 52, 58, 61, 57, 63, 66, 60, 55, 59, 72, 81, 77, 64, 48, 35]
export const weeks = ['2 Nov', '9 Nov', '16 Nov', '23 Nov', '30 Nov', '7 Dec', '14 Dec', '21 Dec']
export const latency = [{ name: 'This year', values: [62, 60, 63, 55, 51, 52, 46, 42] }, { name: 'Last year', values: [58, 59, 61, 60, 62, 59, 61, 60] }]
export const sent = [['Mon', 6.2], ['Tue', 8.9], ['Wed', 7.4], ['Thu', 12.1], ['Fri', 9.6], ['Sat', 4.8], ['Sun', 13.4]].map(([name, value], i) => ({ name: name as string, value: value as number, now: i === 6 }))
export const memory = [{ name: 'Git server', value: 612, max: 640, says: 'Almost full' }, { name: 'Web proxy', value: 38, max: 128, says: 'Running' }, { name: 'DNS', value: 82, max: 256, says: 'Running' }, { name: 'Photos', value: 1024, max: 1024, says: 'Stopped' }]
export const zones = ['Amsterdam', 'Athens', 'Auckland', 'Bengaluru', 'Berlin', 'Buenos Aires', 'Cairo', 'Chicago', 'Dubai', 'Helsinki', 'Hong Kong', 'Istanbul', 'Jakarta', 'Johannesburg', 'Karachi', 'Kathmandu', 'Lagos', 'Lisbon', 'London', 'Los Angeles', 'Madrid', 'Mexico City', 'Mumbai', 'Nairobi', 'New York', 'Oslo', 'Paris', 'São Paulo', 'Seoul', 'Singapore', 'Sydney', 'Tokyo'].map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }))
export const code = `// Runs every night at two
export async function backUp(folder, keep = 7) {
  const copies = await list(folder)
  if (copies.length >= keep) await remove(copies[0])

  return save(folder, { name: 'nightly.tar', compress: true })
}`
