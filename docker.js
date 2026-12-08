(() => {
  const lessons = [
    {
      name: 'Images and containers',
      flow: ['Registry', 'Image', 'Container', 'Main process'],
      steps: [
        [1, 'Inspect an image', 'An image packages the filesystem and defaults needed to run an application. A tag can move. A digest identifies specific image content.', 'docker image inspect nginx:1.28'],
        [2, 'Run a local container', 'A container is a runnable instance of an image. This example publishes container port 80 only on localhost, at host port 8080.', 'docker run --name web -d -p 127.0.0.1:8080:80 nginx:1.28'],
        [3, 'Check what happened', 'The container stays running while its main process runs. Include stopped containers when investigating an immediate exit.', 'docker ps -a --filter name=web\ndocker logs --tail 30 web'],
      ],
    },
    {
      name: 'Dockerfiles and builds',
      flow: ['Build context', 'Dockerfile', 'Build stage', 'Runtime image'],
      steps: [
        [0, 'Prepare the build context', 'Use .dockerignore to keep unnecessary files and local credentials out of the build context. Keep dependency manifests available for repeatable builds.', 'docker build -t shop-api:dev .'],
        [2, 'Separate build and runtime', 'A multi-stage Dockerfile can compile in one stage and copy the resulting files into a smaller runtime stage. Keep build tools out of that final image when possible.', 'docker image history shop-api:dev'],
        [3, 'Inspect and promote the artifact', 'Verify the runtime user, entrypoint, and health check. Promote the tested image by its digest so production runs the same artifact.', "docker image inspect shop-api:dev --format '{{json .Config}}'"],
      ],
    },
    {
      name: 'Networks and published ports',
      flow: ['Host port', 'Published mapping', 'Container port', 'Process listener'],
      steps: [
        [1, 'Read the mapping', 'The left side of -p is the host address and port. The right side is the container port. EXPOSE can document an intended port without publishing it.', 'docker port web'],
        [3, 'Find the actual listener', 'Published ports must match the application listener. A process bound only to loopback inside the container will not accept traffic arriving through the container network interface.', 'docker logs --tail 30 web'],
        [2, 'Use names between services', 'On a shared Compose network, services use names such as api or db and the port inside the container. Host port publishing is for clients outside that network.', 'docker compose ps'],
      ],
    },
    {
      name: 'Volumes and persistence',
      flow: ['Application writes', 'Container mount', 'Named volume', 'Backup'],
      steps: [
        [1, 'Trace the mount', 'The writable container layer is tied to the container. Mount durable data outside that layer so it survives container replacement.', "docker inspect shop-db --format '{{json .Mounts}}'"],
        [2, 'Choose a volume or bind mount', 'A named volume is managed by Docker. A bind mount points to a specific host path and inherits host-side path and permission requirements.', 'docker volume inspect shop_db-data'],
        [3, 'Plan for restore', 'Persistent storage survives container replacement. A database still needs backups and a tested restore so it can recover from corruption or host failure.', 'docker volume ls'],
      ],
    },
    {
      name: 'Compose and production triage',
      flow: ['Compose file', 'Services', 'Health checks', 'User request'],
      steps: [
        [0, 'Validate the Compose model', 'Check service names, networks, ports and resolved settings before a release. Quiet mode validates without printing the resolved configuration.', 'docker compose config --quiet'],
        [2, 'Distinguish running from ready', 'Use a health check and service_healthy for dependencies that must be ready at startup. Applications should still handle temporary dependency loss.', 'docker compose ps --all'],
        [3, 'Verify the user path', 'Check service status, logs and restart counts after a targeted change. Test the request through the public entry point before closing the incident.', 'docker compose logs --tail 30 proxy api db'],
      ],
    },
  ];

  const incidents = [
    {
      name: '502 Bad Gateway',
      symptom: 'A Compose reverse proxy returns 502 after adding a container. The API starts and reports a healthy listener.',
      evidence: [
        ['Read proxy logs', 'docker compose logs --tail 20 proxy', 'upstream connect failed: connection refused at 127.0.0.1:8080'],
        ['Inspect the upstream setting', 'Deployment review (simulated)', 'proxy_pass http://127.0.0.1:8080;'],
        ['Read API logs', 'docker compose logs --tail 20 api', 'Listening on 0.0.0.0:8080. Proxy and api share the default network.'],
      ],
      fixes: [
        ['Use api:8080 as the upstream', true, 'Loopback inside the proxy refers to the proxy container. Use the API service name and container port, validate the proxy configuration, and reload it through the deployment process.'],
        ['Increase the proxy timeout', false, 'The refusal is immediate because the proxy is connecting to its own loopback address.'],
        ['Publish the database port', false, 'The proxy needs to reach the API over their shared network. Publishing an unrelated service does not fix that route.'],
      ],
      verify: 'Proxy resolves api on the Compose network.\nExternal checkout route → HTTP 200.\nMonitor error rates for new upstream failures.',
      followup: 'If service name or port is already correct, compare network membership, the application listener, upstream protocol, and health.',
      source: 'https://docs.docker.com/engine/containers/run/',
    },
    {
      name: 'Container restart loop',
      symptom: 'The API container keeps restarting during a memory-heavy request after a release.',
      evidence: [
        ['List service state', 'docker compose ps --all', 'api  Restarting (137)'],
        ['Inspect the exit state', 'docker inspect shop-api-1', 'State.OOMKilled: true\nState.ExitCode: 137\nHostConfig.Memory: 134217728'],
        ['Compare deployment settings', 'Release diff (simulated)', 'Memory limit: 512 MiB → 128 MiB. Last healthy revision ran within 512 MiB.'],
      ],
      fixes: [
        ['Disable health checks', false, 'The runtime reports an out-of-memory kill. Removing a health check will leave memory pressure unchanged.'],
        ['Restore the tested limit after checking host capacity', true, 'Confirm available host memory, restore the tested limit through Compose, and investigate the workload’s memory demand before raising it further.'],
        ['Add a faster restart policy', false, 'The workload would continue hitting the same memory limit.'],
      ],
      verify: 'API stays running under a representative request.\nNo new OOM kills or restarts.\nMemory usage remains below the tested limit.',
      followup: 'Exit code 137 alone only indicates SIGKILL. Confirm OOM status and compare runtime logs and host memory before selecting a fix.',
      source: 'https://docs.docker.com/engine/containers/resource_constraints/',
    },
    {
      name: 'Database startup race',
      symptom: 'On a cold start, the API exits before Postgres accepts connections. Starting the API later works.',
      evidence: [
        ['Read service startup logs', 'docker compose logs --tail 30 api db', 'api: connection refused at db:5432\ndb: database system is ready to accept connections (8 seconds later)'],
        ['Inspect dependency settings', 'Compose manifest review (simulated)', 'api depends_on: db\ndb has no healthcheck'],
        ['Check the database once started', 'docker compose exec db pg_isready', '/var/run/postgresql:5432 - accepting connections'],
      ],
      fixes: [
        ['Hardcode the database IP', false, 'The database address resolved. The failure occurred because the process was still starting.'],
        ['Add a fixed ten-second sleep', false, 'Startup times change. A fixed delay cannot confirm that the dependency is ready.'],
        ['Gate startup on database health and add retries', true, 'Give db a health check and configure the API dependency with condition: service_healthy. Add bounded retries for transient database failures after startup.'],
      ],
      verify: 'Cold start: db becomes healthy before api starts.\nAPI connects successfully and serves the smoke-test request.\nA transient database restart is handled by retries.',
      followup: 'Choose a health check that reflects the dependency your application needs. If the database is ready but the API still fails, check credentials, migrations, and the target database.',
      source: 'https://docs.docker.com/compose/how-tos/startup-order/',
    },
  ];

  initTrainingLab(document.querySelector('#docker'), lessons, incidents);
})();
