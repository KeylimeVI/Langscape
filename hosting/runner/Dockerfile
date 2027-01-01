# syntax=docker/dockerfile:1
FROM node:24-bookworm AS setup
WORKDIR /runner
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY setup.mjs configuration.mjs ./
COPY themes/obsidian-default.mjs ./themes/
RUN npm run setup

FROM node:24-bookworm-slim
WORKDIR /runner
COPY --from=setup /runner/node_modules ./node_modules
COPY --from=setup /runner/.engine/node_modules ./.engine/node_modules
COPY --from=setup /runner/.engine/quartz ./.engine/quartz
COPY --from=setup /runner/.engine/.quartz ./.engine/.quartz
COPY --from=setup /runner/.engine/public/prescript-*.js /runner/.engine/public/postscript-*.js ./.engine/public/
COPY --from=setup /runner/.engine/public/static/ ./.engine/public/static/
COPY --from=setup /runner/.engine/package.json /runner/.engine/quartz.config.default.yaml ./.engine/
COPY --chmod=644 build.mjs configuration.mjs input.mjs output.mjs server.mjs job.mjs options.mjs homepage.mjs syntax-trees.mjs gloss-page.mjs visibility.mjs ./
COPY --chmod=644 gloss/*.mjs gloss/LICENSE ./gloss/
COPY --chmod=644 themes/*.mjs ./themes/
COPY --chmod=644 themes/assets/* ./themes/assets/
COPY --chmod=644 test/*.mjs ./test/
RUN chmod -R u=rwX,go=rX /runner
ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
USER node
# Confirm the final image can build without Git, outbound access or write
# access to its template. No application secrets are ever required here.
RUN --network=none node --test test/*.test.mjs
CMD ["node", "server.mjs"]
