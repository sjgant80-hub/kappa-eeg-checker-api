// kappa-eeg-checker-api · Express HTTP wrapper around kappa-eeg-checker-sdk · MIT · AI-Native Solutions
import express from 'express';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ ok: true, tool: 'kappa-eeg-checker', version: '1.0.0' }));

app.post('/parseEDF', async (req, res) => {
  try {
    const { parseEDF } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof parseEDF === 'function' ? await parseEDF(req.body) : { error: 'parseEDF not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/parseCSV', async (req, res) => {
  try {
    const { parseCSV } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof parseCSV === 'function' ? await parseCSV(req.body) : { error: 'parseCSV not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/parseJSON', async (req, res) => {
  try {
    const { parseJSON } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof parseJSON === 'function' ? await parseJSON(req.body) : { error: 'parseJSON not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/sampleEntropy', async (req, res) => {
  try {
    const { sampleEntropy } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof sampleEntropy === 'function' ? await sampleEntropy(req.body) : { error: 'sampleEntropy not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/coarseGrain', async (req, res) => {
  try {
    const { coarseGrain } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof coarseGrain === 'function' ? await coarseGrain(req.body) : { error: 'coarseGrain not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/multiscaleEntropy', async (req, res) => {
  try {
    const { multiscaleEntropy } = await import('@ai-native-solutions/kappa-eeg-checker-sdk');
    const out = typeof multiscaleEntropy === 'function' ? await multiscaleEntropy(req.body) : { error: 'multiscaleEntropy not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('kappa-eeg-checker-api listening on :' + PORT));
