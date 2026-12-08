FROM nginx:alpine
COPY index.html style.css app.js lab.js training.js kubernetes.js docker.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
