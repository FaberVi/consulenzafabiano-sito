FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css script.js contatti.js robots.txt sitemap.xml og-image.jpg favicon.ico favicon.svg /usr/share/nginx/html/
COPY paghe-agricole-canosa/index.html /usr/share/nginx/html/paghe-agricole-canosa/index.html
COPY lavoro-domestico-colf-badanti/index.html /usr/share/nginx/html/lavoro-domestico-colf-badanti/index.html
COPY caf-cdl-730-isee-canosa/index.html /usr/share/nginx/html/caf-cdl-730-isee-canosa/index.html

EXPOSE 80
