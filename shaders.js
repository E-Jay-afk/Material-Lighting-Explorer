
export const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

        vNormal = normalize(normalMatrix * normal);
        vViewPosition = mvPosition.xyz;

        gl_Position = projectionMatrix * mvPosition;
    }
`;

export const fragmentShader = `
    uniform vec3 objectColor;

    uniform vec3 ambientColor;
    uniform float ambientIntensity;

    uniform vec3 directionalLightColor;
    uniform float directionalLightIntensity;
    uniform vec3 directionalLightDirection;

    uniform vec3 pointLightColor;
    uniform float pointLightIntensity;
    uniform vec3 pointLightPosition;
    uniform float pointLightDistance;
    uniform float pointLightDecay;

    uniform vec3 spotLightColor;
    uniform float spotLightIntensity;
    uniform vec3 spotLightPosition;
    uniform vec3 spotLightDirection;
    uniform float spotLightDistance;
    uniform float spotLightDecay;
    uniform float spotLightAngle;
    uniform float spotLightPenumbra;

    uniform float shininess;
    uniform float specularStrength;

    // 0 = Phong, 1 = Blinn-Phong
    uniform int shadingModel;

    // 0 = All, 1 = Ambient, 2 = Diffuse, 3 = Specular
    uniform int debugMode;

    varying vec3 vNormal;
    varying vec3 vViewPosition;

    float calculateSpecular(vec3 N, vec3 L, vec3 V) {

        if (max(dot(N, L), 0.0) <= 0.0) {
            return 0.0;
        }

        if (shadingModel == 0) {
            vec3 R = reflect(-L, N);
            return pow(max(dot(R, V), 0.0), shininess);
        }

        vec3 H = normalize(L + V);
        return pow(max(dot(N, H), 0.0), shininess);
    }

    float calculateAttenuation(
        float distanceToLight,
        float lightRange,
        float decay
    ) {
        float attenuation = 1.0 / max(
            pow(max(distanceToLight, 0.01), decay),
            0.01
        );

        if (lightRange > 0.0) {
            float rangeFactor = clamp(
                1.0 - pow(distanceToLight / lightRange, 4.0),
                0.0,
                1.0
            );

            attenuation *= rangeFactor * rangeFactor;
        }

        return attenuation;
    }

    void main() {

        vec3 N = normalize(vNormal);
        vec3 V = normalize(-vViewPosition);

        // AMBIENT
        vec3 ambient =
            objectColor *
            ambientColor *
            ambientIntensity;

        // DIRECTIONAL LIGHT
        vec3 DL = normalize(directionalLightDirection);

        float directionalDiffuseFactor =
            max(dot(N, DL), 0.0);

        vec3 directionalDiffuse =
            objectColor *
            directionalLightColor *
            directionalLightIntensity *
            directionalDiffuseFactor;

        float directionalSpecularFactor =
            calculateSpecular(N, DL, V);

        vec3 directionalSpecular =
            directionalLightColor *
            directionalLightIntensity *
            specularStrength *
            directionalSpecularFactor;

        // POINT LIGHT
        vec3 pointToSurface =
            vViewPosition - pointLightPosition;

        float pointDistance = length(pointToSurface);

        vec3 PL = normalize(
            pointLightPosition - vViewPosition
        );

        float pointAttenuation = calculateAttenuation(
            pointDistance,
            pointLightDistance,
            pointLightDecay
        );

        float pointDiffuseFactor =
            max(dot(N, PL), 0.0);

        vec3 pointDiffuse =
            objectColor *
            pointLightColor *
            pointLightIntensity *
            pointDiffuseFactor *
            pointAttenuation;

        float pointSpecularFactor =
            calculateSpecular(N, PL, V);

        vec3 pointSpecular =
            pointLightColor *
            pointLightIntensity *
            specularStrength *
            pointSpecularFactor *
            pointAttenuation;

        // SPOTLIGHT
        vec3 spotToSurface =
            vViewPosition - spotLightPosition;

        float spotDistance = length(spotToSurface);

        vec3 SL = normalize(
            spotLightPosition - vViewPosition
        );

        vec3 spotDirection = normalize(spotLightDirection);

        float spotCosine = dot(
            normalize(-SL),
            spotDirection
        );

        float outerCutoff = cos(spotLightAngle);

        float innerCutoff = cos(
            spotLightAngle * (1.0 - spotLightPenumbra)
        );

        float spotEffect = smoothstep(
            outerCutoff,
            innerCutoff,
            spotCosine
        );

        float spotAttenuation = calculateAttenuation(
            spotDistance,
            spotLightDistance,
            spotLightDecay
        );

        float spotDiffuseFactor =
            max(dot(N, SL), 0.0);

        vec3 spotDiffuse =
            objectColor *
            spotLightColor *
            spotLightIntensity *
            spotDiffuseFactor *
            spotAttenuation *
            spotEffect;

        float spotSpecularFactor =
            calculateSpecular(N, SL, V);

        vec3 spotSpecular =
            spotLightColor *
            spotLightIntensity *
            specularStrength *
            spotSpecularFactor *
            spotAttenuation *
            spotEffect;

        // GROUP LIGHTING CONTRIBUTIONS
        vec3 totalDiffuse =
            directionalDiffuse +
            pointDiffuse +
            spotDiffuse;

        vec3 totalSpecular =
            directionalSpecular +
            pointSpecular +
            spotSpecular;

        // DEBUG OUTPUT
        vec3 finalColor;

        if (debugMode == 1) {
            finalColor = ambient;
        }
        else if (debugMode == 2) {
            finalColor = totalDiffuse;
        }
        else if (debugMode == 3) {
            finalColor = totalSpecular;
        }
        else {
            finalColor = ambient + totalDiffuse + totalSpecular;
        }

        gl_FragColor = vec4(finalColor, 1.0);
    }
`;
