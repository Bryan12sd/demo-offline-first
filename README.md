# Offline Events Sync — React Native

Mini módulo en React Native + TypeScript que permite registrar eventos sin conexión, almacenarlos localmente y sincronizarlos cuando hay conectividad, evitando duplicados mediante idempotencia.

---

## Funcionalidades

### Registro de eventos offline

Formulario con campos:
- type: PAYMENT | VISIT | REWARD
- amount: opcional según tipo
- note

Al guardar se crea un evento con:
- id (UUID)
- createdAt (ISO)
- status: PENDING | SYNCED | FAILED
- payload: datos del formulario

Persistencia local usando AsyncStorage.

---

### Lista de eventos

- Lista ordenada por fecha (descendente)
- Visualización de estado con badge de color:
  - PENDING (naranja)
  - SYNCED (verde)
  - FAILED (rojo)
- Filtro por estado
- Eliminación manual de eventos

---

### Sincronización simulada

- Botón Sync que intenta enviar eventos PENDING
- Servidor simulado con:
  - Fallos aleatorios
  - Control de idempotencia (no duplica eventos)
- Resultado:
  - Éxito → SYNCED
  - Error → FAILED (permite reintento)

---

### Manejo de conectividad

- Detección de estado online/offline
- Botón de sincronización deshabilitado cuando no hay internet
- Indicador visual de conectividad

---
## Tecnologías

- React Native
- TypeScript
- React Navigation
- AsyncStorage
- NetInfo
- UUID

---

## Ejecución del proyecto

```bash
npm install
npx react-native run-android
```
Demostrar un flujo offline-first con:

- Persistencia local
- Manejo de estados
- Sincronización segura
- Reintentos
- Idempotencia básica

Enfocado en patrones reales usados en aplicaciones con conectividad inestable.

## Autor

Bryan Cordero  
Prueba técnica — módulo de sincronización offline

