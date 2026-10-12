import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyParagraphs} from './tool-html';
test('Daily outcome lines use individual paragraphs without forced justified breaks',()=>{
 const html=dailyParagraphs('T.D.5.4 · Anlamı tahmin edebilme\na) Bağlam ipuçları belirlenir.\nb) Tahminin gerekçesi açıklanır.\n\nÖğrenciler metni okuyarak görüşlerini paylaşır.');
 assert.equal((html.match(/<p/g)||[]).length,4);
 assert.equal((html.match(/text-align:left/g)||[]).length,3);
 assert.ok(!html.includes('<br>'));
 assert.ok(html.includes('<p>Öğrenciler'));
});
test('Daily paragraphs escape editable text',()=>assert.equal(dailyParagraphs('<script>\nA & B'),'<p>&lt;script&gt;</p><p>A &amp; B</p>'));
