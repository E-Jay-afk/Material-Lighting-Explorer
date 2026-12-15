
export const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;

        gl_Position = projectionMatrix * mvPosition;
    }
`;



export const fragmentShader = `
    uniform vec3 lightDirection;
    uniform vec3 objectColor;

    uniform vec3 ambientColor;
    uniform float ambientIntensity;

    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
        vec3 normal = normalize(vNormal);
        vec3 light = normalize(lightDirection);
        vec3 view = normalize(vViewPosition);

        // Ambient illumination
        vec3 ambient = ambientColor * ambientIntensity;

        // Diffuse illumination
        float diffuse = max(dot(normal, light), 0.0);
        vec3 diffuseLight = vec3(diffuse);

        // Phong specular illumination
        vec3 reflection = reflect(-light, normal);
        float specular = pow(
            max(dot(reflection, view), 0.0),
            32.0
        );

        vec3 specularLight = vec3(specular);

        // Combine lighting components
        vec3 finalColor = objectColor * (ambient + diffuseLight)
                        + specularLight;

        gl_FragColor = vec4(finalColor, 1.0);
    }
`;
