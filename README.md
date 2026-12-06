# Ranking de cursos de Bacharelado em Administração Pública

Site estático: abra `index.html` no navegador ou publique a pasta no GitHub Pages.

- `index.html`, `style.css`, `app.js`: página e lógica dos métodos Soma Ponderada e TOPSIS.
- `dados.js`: matriz de decisão (24 alternativas) e pesos SWING/ROC, gerados da planilha.
- `scripts/gerar_dados.py`: regera o `dados.js` a partir da planilha (`python scripts/gerar_dados.py planilha.xlsx`). Requer `openpyxl`.

A planilha não está no repositório de propósito (contém dados pessoais dos integrantes).
