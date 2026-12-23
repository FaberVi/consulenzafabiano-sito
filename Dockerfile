FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css script.js contatti.js robots.txt sitemap.xml og-image.jpg favicon.ico favicon.svg /usr/share/nginx/html/

EXPOSE 80
