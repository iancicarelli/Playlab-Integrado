# Sitio de Playlab: compila el front y lo sirve con nginx, que además reenvía la API.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vacía: el sitio y la API comparten dominio
ENV VITE_API_URL=
RUN npm run build
# Se comprimen aquí, una vez y al máximo, y no en cada visita
RUN find dist -type f \( -name '*.js' -o -name '*.css' -o -name '*.html' -o -name '*.wasm' -o -name '*.task' \) \
    -exec gzip -9 -k {} +

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
