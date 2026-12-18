# Publicar `besttensor.tech` en GitHub Pages + Name.com ($0)

## 1. Subir la web a GitHub Pages (1 minuto)
Si aún no has iniciado sesión en GitHub CLI en esta máquina:

```bash
gh auth login
cd ~/tensor-solutions/web
gh repo create tensor-solutions-web --public --source=. --remote=origin --push
gh api -X POST repos/:owner/tensor-solutions-web/pages -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/'
```
*(Si usas la cuenta del GitHub Student Pack, inicia sesión con esa cuenta en `gh auth login`.)*

---

## 2. Configurar DNS en Name.com (`besttensor.tech`)
Entra a `https://www.name.com/account/domain/details/besttensor.tech` → **Manage DNS Records** y agrega exactamente estos registros (borra cualquier registro `A` o `CNAME` anterior en `@` o `www` que venga por defecto):

| Type | Host | Answer / Target | TTL |
|---|---|---|---|
| `A` | `@` (vacío o `@`) | `185.199.108.153` | `300` |
| `A` | `@` | `185.199.109.153` | `300` |
| `A` | `@` | `185.199.110.153` | `300` |
| `A` | `@` | `185.199.111.153` | `300` |
| `CNAME` | `www` | `<TU_USUARIO_GITHUB>.github.io` | `300` |

En el repositorio de GitHub (`Settings → Pages`):
- Verifica que **Custom domain** muestre `besttensor.tech` (ya va incluido en el archivo `CNAME`).
- Cuando propaguen los DNS (5–30 min), marca **Enforce HTTPS**.
- **Importante:** desactiva **Auto-Renew** en Name.com si no quieres que te cobre el año 2 automáticamente.

---

## 3. Correo corporativo gratis (`hola@besttensor.tech` → Gmail)
Con **Cloudflare Email Routing** (plan gratuito):
1. Crea cuenta gratuita en Cloudflare, agrega `besttensor.tech` y copia los mismos 4 registros `A` + `CNAME` de arriba en Cloudflare DNS.
2. En Name.com cambia los **Nameservers** a los 2 que te da Cloudflare.
3. En Cloudflare → **Email → Email Routing**, activa la ruta `hola@besttensor.tech` → `tensorsolutionssas@gmail.com`.
4. Así cualquier cliente que escriba a `hola@besttensor.tech` llega directo a tu bandeja actual sin pagar buzón.
