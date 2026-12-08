(() => {
  const lessons = [
    {
      name: 'Cluster basics',
      flow: ['kubectl', 'API server', 'Scheduler', 'Kubelet'],
      steps: [
        [0, 'Declare what you want', 'kubectl sends an object to the Kubernetes API. The control plane records your desired state.', 'kubectl get nodes'],
        [2, 'Find a node', 'The scheduler assigns an unscheduled Pod to a node that can satisfy its requirements. A Pod is the smallest deployable unit and can contain multiple containers.', 'kubectl -n shop get pods -o wide'],
        [3, 'Start the workload', 'The kubelet on the assigned node asks the container runtime to pull the image and start the container. Pod events reveal what happens during startup.', 'kubectl -n shop describe pod api-7d8f-x9q2m'],
      ],
    },
    {
      name: 'Deployments and scaling',
      flow: ['Deployment', 'ReplicaSet', 'Pod replicas'],
      steps: [
        [0, 'Set the desired state', 'A Deployment owns the rollout of a Pod template and specifies how many replicas you want to run.', 'kubectl -n shop get deploy api'],
        [1, 'Watch reconciliation', 'The Deployment manages ReplicaSets. A ReplicaSet creates or removes Pods to reach its desired replica count.', 'kubectl -n shop get rs -l app=api'],
        [2, 'Follow a release', 'Changing the Pod template creates a new revision. A rolling update replaces old replicas gradually and uses readiness to decide which Pods can serve.', 'kubectl -n shop rollout status deployment/api'],
      ],
    },
    {
      name: 'Networking and traffic',
      flow: ['Client', 'Ingress controller', 'Service', 'Ready Pod'],
      steps: [
        [1, 'Match the request', 'An Ingress controller uses host and path rules to choose a backend. The Ingress object describes those rules.', 'kubectl -n shop describe ingress shop'],
        [2, 'Resolve the backend', 'A Service offers a stable address. Its selector matches Pods, and EndpointSlices describe the selected backends and their readiness.', 'kubectl -n shop get endpointslices -l kubernetes.io/service-name=api'],
        [3, 'Reach the application', 'The Service targetPort must match the port where the process listens. A Pod can look healthy while a proxy still gets a connection error on the wrong port.', 'kubectl -n shop get svc api -o yaml'],
      ],
    },
    {
      name: 'Configuration and health',
      flow: ['ConfigMap or Secret', 'Container startup', 'Health probes', 'Service traffic'],
      steps: [
        [0, 'Supply configuration', 'Use ConfigMaps for non-sensitive settings and Secrets for sensitive values. A required variable missing from the environment can make the application exit at startup.', 'kubectl -n shop describe deployment api'],
        [2, 'Read the right probe', 'Startup probes give slow applications time to initialize. A failed readiness probe keeps a Pod out of normal Service traffic. A failed liveness probe can restart the container.', 'kubectl -n shop describe pod api-7d8f-x9q2m'],
        [3, 'Confirm recovery', 'Check readiness and restarts, then send a request through the route users actually use. Running is a Pod phase, while readiness indicates whether it can serve.', 'kubectl -n shop get pods -l app=api'],
      ],
    },
    {
      name: 'Production triage',
      flow: ['Alert', 'Events and logs', 'Targeted change', 'Verification'],
      steps: [
        [0, 'Scope the incident', 'Identify the affected route, namespace, workload and recent rollout. Confirm the cluster context before investigating.', 'kubectl config current-context'],
        [1, 'Follow the first failing boundary', 'Use events for scheduling or image pulls, previous container logs for restarts, and Service endpoints and upstream logs for 502s.', 'kubectl -n shop get events --sort-by=.metadata.creationTimestamp'],
        [3, 'Prove recovery', 'Use your normal change path to restore the last known-good configuration when appropriate. Verify rollout health, test the user path, and watch error rates or restart counts.', 'kubectl -n shop rollout status deployment/api'],
      ],
    },
  ];

  const incidents = [
    {
      name: '502 Bad Gateway',
      symptom: 'Checkout returns HTTP 502 through the ingress immediately after a Service change. Both API Pods are Ready.',
      evidence: [
        ['Read ingress error', 'Ingress error log', 'connect() failed (111: Connection refused) while connecting to upstream 10.244.1.21:8081'],
        ['Inspect Service and EndpointSlices', 'kubectl -n shop describe svc api\nkubectl -n shop get endpointslices -l kubernetes.io/service-name=api', 'Service port: 80\nTargetPort: 8081\nReady backend: 10.244.1.21:8081'],
        ['Read application log', 'kubectl -n shop logs deployment/api --tail=20', 'API started. Listening on 0.0.0.0:8080.'],
      ],
      fixes: [
        ['Restore targetPort to 8080', true, 'The process listens on 8080, but the Service sends upstream traffic to 8081. Restore targetPort in the Service manifest through your normal deployment process.'],
        ['Increase ingress timeouts', false, 'The connection is refused immediately. A longer timeout cannot open a port the application is not listening on.'],
        ['Scale the Deployment', false, 'Both existing Pods are Ready. More replicas would still receive traffic on the wrong port.'],
      ],
      verify: 'EndpointSlice backend now uses 8080.\nCheckout through ingress → HTTP 200.\nWatch upstream errors and 5xx rates before closing the incident.',
      followup: 'If endpoints are missing, check the Service selector and Pod readiness. If the port is correct, inspect upstream protocol, network policy, and the proxy log.',
      source: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/',
    },
    {
      name: 'CrashLoopBackOff',
      symptom: 'New API Pods repeatedly restart after a configuration rollout. Older Pods are still serving.',
      evidence: [
        ['Describe the affected Pod', 'kubectl -n shop describe pod api-7d8f-x9q2m', 'State: Waiting (CrashLoopBackOff)\nLast state: Terminated (Error, exit code 1)\nRestart count: 6'],
        ['Read previous container logs', 'kubectl -n shop logs api-7d8f-x9q2m -c api --previous', 'Fatal: required environment variable DB_HOST is missing.'],
        ['Inspect configuration references', 'kubectl -n shop describe deployment api', 'Container: api\nEnvironment: PORT=8080\nNo DB_HOST reference on the new Pod template.'],
      ],
      fixes: [
        ['Disable the liveness probe', false, 'The process exits with code 1 and reports a missing variable. A probe change would leave the startup error in place.'],
        ['Restore the DB_HOST reference', true, 'Restore the expected DB_HOST configuration reference on the Deployment and roll out the corrected Pod template. If impact is growing, consider restoring the last known-good release through your normal change path.'],
        ['Delete the failing Pod', false, 'The Deployment would replace it with a Pod using the same faulty template.'],
      ],
      verify: 'Deployment api successfully rolled out.\nNew replicas: Ready. Restart counts stay flat.\nPrevious startup failure is absent and a smoke test passes.',
      followup: 'Other crash loops can come from OOM kills, probe failures, bad entrypoints, or missing dependencies. Use the termination reason, exit code, events, and previous logs to distinguish them.',
      source: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
    },
    {
      name: 'ImagePullBackOff',
      symptom: 'A new API revision stalls before the application process starts. The previous revision is still available.',
      evidence: [
        ['Inspect Pod events', 'kubectl -n shop describe pod api-7d8f-x9q2m', 'Failed to pull registry.example.com/shop/api:1.24.0-typo\nRegistry response: manifest unknown\nWaiting reason: ImagePullBackOff'],
        ['Check the deployed image', 'kubectl -n shop get deploy api -o jsonpath="{.spec.template.spec.containers[*].image}"', 'registry.example.com/shop/api:1.24.0-typo'],
        ['Compare with release metadata', 'Approved release artifact (simulated)', 'Approved image: registry.example.com/shop/api:1.24.0\nThe deployed tag is absent.'],
      ],
      fixes: [
        ['Restart the kubelet', false, 'The registry responds and reports that it cannot find the manifest. Restarting the kubelet would retry the same image reference.'],
        ['Switch to the latest tag', false, 'A mutable tag can point to an unreviewed build. Use the verified release artifact.'],
        ['Restore the approved image reference', true, 'Update the manifest to the verified tag or approved digest and redeploy. The kubelet can now pull the intended artifact.'],
      ],
      verify: 'Pod events: Pulled → Created → Started.\nNew replicas: Ready. Deployment rollout completes.\nConfirm the running image digest matches the approved artifact.',
      followup: 'For unauthorized errors, check registry access and the namespace’s imagePullSecrets. For timeouts, investigate node-to-registry DNS and connectivity.',
      source: 'https://kubernetes.io/docs/concepts/containers/images/',
    },
  ];

  initTrainingLab(document.querySelector('#kubernetes'), lessons, incidents);
})();
