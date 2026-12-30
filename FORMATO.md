# Formato del archivo de mundo (`.forja.json`)

Es el puente entre la Forja y el Generador de Presentaciones: el agente prepara un mundo en este formato y la Forja lo abre para ajustarlo y presentarlo. La Forja también lo descarga desde **📂 Abrir → ⬇ Descargar este mundo (.json)**.

```json
{
  "formato": "forja-de-mundos",
  "version": 1,
  "nombre": "La Travesía Azul",
  "metafora": "Corte transversal del océano…",
  "paleta": { "n": "Oceánica", "fondo": "#06283D", "fondo2": "#1FA9A0", "tinta": "#DFF6F5", "acento": "#FF7A59", "acento2": "#F2E7D5", "av": "🐢" },
  "avatar": "🐢",
  "avatarImg": null,
  "avatarImg2": null,
  "escenas": [
    {
      "fondoImg": null,
      "estilo": { "acento": "#FF7A59", "texto": "#FFFFFF", "borde": "rgba(255,255,255,.9)", "relleno": "rgba(12,16,12,.30)", "brillo": "#E8C06B" },
      "viajeroIni": { "x": 10, "y": 80 },
      "nodos": [
        { "nombre": "ESENCIA", "x": 18, "y": 28, "esc": 1, "tam": 1,
          "pantallas": [ { "titulo": "El motor azul del planeta", "vinetas": ["Regulan clima"], "ancla": "Dato memorable" } ] }
      ]
    }
  ]
}
```

## Reglas al abrir

| Campo | Regla |
|---|---|
| `formato` | Si viene, debe ser `forja-de-mundos`. |
| `version` | Si viene, no puede ser mayor que la que entiende la Forja (hoy 1). |
| `escenas` | Al menos una; se abren hasta 40. También se acepta el formato anterior con `nodos` en la raíz. |
| `nodos` | Se recomiendan 5 por escena (avisa si hay más); se abren hasta 30. |
| `nombre` del nodo | Texto, se pasa a mayúsculas y se corta en 14 caracteres. |
| `x`, `y` | Porcentaje del tablero, de 0 a 100. |
| `esc` / `tam` | Escala del personaje 0,5 a 1,5; tamaño de burbuja 0,6 a 1,6. |
| `pantallas` | Hasta 10 por nodo, 8 viñetas cada una; todo se trata como texto. |
| Colores (`paleta`, `estilo`) | Solo `#hex` o `rgb()/rgba()`; lo demás se descarta. |
| `fondoImg`, `avatarImg`, `avatarImg2` | Solo medios incrustados `data:image/…;base64,…` o `data:video/…;base64,…`. Las direcciones externas se quitan y se avisa. |
| Tamaño | Máximo 60 MB por archivo. |

Abrir un archivo reemplaza el mundo actual; **Ctrl/⌘ Z** lo recupera.
