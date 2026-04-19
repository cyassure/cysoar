# CySOAR — SSO Integration Notes

CySOAR (Node-RED) is gated by oauth2-proxy (cy-proxy) via nginx `auth_request`.
No code changes were required to CySOAR itself — SSO worked out of the box once
the nginx + cy-proxy infrastructure was in place.

This document records the required server-side configuration so it can be
reproduced on a fresh install or diagnosed if broken.

---

## How CySOAR SSO Works

```
Browser → nginx (cysoc.DOMAIN)
        → auth_request /oauth2/auth → cy-proxy (127.0.0.1:4180)
        → cy-proxy validates session cookie (domain: .BASE_DOMAIN)
        → returns 200 (authenticated) or 401 (redirect to login)

nginx proxies authenticated requests to Node-RED on 127.0.0.1:1880
Node-RED itself requires no auth — nginx/cy-proxy is the auth gate
```

CySOAR/Node-RED does not receive or process any identity headers. Authentication
is enforced entirely at the nginx layer.

---

## Required nginx Block (cycentra-modules)

```nginx
server {
    listen 443 ssl;
    server_name cysoc.DOMAIN;

    # oauth2-proxy auth gate
    location /oauth2/ {
        proxy_pass https://127.0.0.1:4180;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Scheme $scheme;
        proxy_set_header Content-Length "";
        proxy_pass_request_body off;
    }

    location = /oauth2/auth {
        proxy_pass https://127.0.0.1:4180;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Scheme $scheme;
        proxy_set_header Content-Length "";
        proxy_pass_request_body off;
    }

    location / {
        auth_request /oauth2/auth;
        error_page 401 = /oauth2/sign_in;

        proxy_pass http://127.0.0.1:1880;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
```

This is generated automatically by `cycentra-setup.sh` — no manual edit needed
on fresh installs.

---

## Logout Behaviour

CySOAR has no native logout. The oauth2-proxy sign-out endpoint is used:

```
https://cysoc.DOMAIN/oauth2/sign_out
```

The CyCentra 360 portal links to this URL from the "Logout" button when the user
is viewing the SOAR module. Visiting the URL clears the oauth2-proxy session cookie
and redirects to the login page.

---

## Troubleshooting

| Symptom | Check |
|---------|-------|
| CySOAR shows login page instead of Node-RED | cy-proxy not running: `systemctl status cycentra-proxy` |
| Redirect loop on SSO login | Cookie domain mismatch — cy-proxy `--cookie-domain` must be `.BASE_DOMAIN` |
| 502 Bad Gateway after auth | Node-RED not running: `docker ps \| grep cysoar` |
| SSO works but Node-RED shows blank/error | Node-RED internal error — `docker logs cysoar` |

---

## April 2026 Integration Sprint — Status

- CySOAR SSO: **working out of the box** ✅
- No code changes required to this repository
- All SSO infrastructure is managed by `cycentra-setup.sh` in the cycentra360 repo
- For full SSO architecture and CyIRIS/Wazuh fix history, see
  `cycentra360/docs/SSO-Troubleshooting.md`
