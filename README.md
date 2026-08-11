# Area3.cl - Asistente IA Distribuido

Sistema de automatización RPA y asistente corporativo basado en una arquitectura híbrida (VPS + Hardware Local). Utiliza modelos multimodales (Visión/Texto) corriendo en hardware in-house para ahorrar costos de API, conectados de forma segura al exterior mediante Tailscale.

## Arquitectura

*   **Front-End / Puerta de Enlace (VPS Público):**
    *   Evolution API (Conector WhatsApp).
    *   Microservicio Node.js (Fastify/TypeScript).
*   **Back-End / IA Local (Windows 11 - RTX 3070):**
    *   Docker Desktop (WSL 2).
    *   Ollama (`minicpm-v` / `llama3.2-vision`).
    *   Playwright (RPA y captura de UI).
*   **Conectividad:** Túnel Mesh VPN mediante Tailscale.
