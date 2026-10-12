import {test} from 'node:test';
import assert from 'node:assert/strict';
import {timeAt,during} from './time-language';
test('clock suffix depends on how the final number is pronounced',()=>{
 for(const [input,output] of [['13:30',"saat 13.30'da"],['10:00',"saat 10.00'da"],['15:00',"saat 15.00'te"],['14:00',"saat 14.00'te"],['12:00',"saat 12.00'de"],['03:00',"saat 03.00'te"],['10:40',"saat 10.40'ta"],['10:20',"saat 10.20'de"],['10:01',"saat 10.01'de"],["saat 13.30'da","saat 13.30'da"]])assert.equal(timeAt(input),output);
});
test('time phrases and lesson periods are suffixed once',()=>{
 for(const [input,output] of [['Teneffüs','teneffüste'],['Ders sırasında','Ders sırasında'],['2. ders','2. ders sırasında'],['2. ders saati','2. ders saatinde'],['öğle arası','öğle arasında'],['13:30–14:00','13.30–14.00 saatleri arasında']])assert.equal(timeAt(input),output);
 assert.equal(during('teneffüs'),'teneffüste');assert.equal(during('Türkçe yazılı sınavı'),'Türkçe yazılı sınavı sırasında');
});
