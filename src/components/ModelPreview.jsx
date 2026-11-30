/*
 * Responsável pela visualização interativa individual
 * dos modelos tridimensionais do catálogo.
 *
 * Configura a cena 3D, a câmera, a iluminação,
 * os reflexos, as sombras e os controles orbitais,
 * permitindo observar os móveis por diferentes ângulos. no catálogo.
 */
import { Suspense } from "react";

import { Canvas } from "@react-three/fiber";

import {
  OrbitControls, //Controle da movimentação orbital da câmera
  ContactShadows,//Produção de combras suaves
  Environment//Configura mapas de iluminação ambiental e reflexos
} from "@react-three/drei";

import Model3D from "./Model3D"; 

function ModelPreview({ src }) { //recebemos somente a propriedade src caminho do objeto que devera ser carregado
  return (
    <div className="model-preview">

      <Canvas
        camera={{
          position: [3, 2.2, 3],
          fov: 40 // Field view, campo de visão
        }}
        shadows
      >

        <color
          attach="background"
          args={["#eff1e9"]}
        />

        <ambientLight intensity={2} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={2}
          castShadow //Permite que a fonte de luz participe do sistema convencional de geração de sombras.
        />

        <Environment preset="apartment" /> {/* Componente do drei que configura um mapa de ambiente, 
        enviroment map*/}

        <Suspense fallback={null}> {/**Agrupamento do modelo e suas sombras de contato */}

          <Model3D src={src} />

          <ContactShadows //Componete do Drei, permite produzir sompbras suaves sem parecer que o objeto ta flutuando no ar.
            position={[0, 0, 0]}
            opacity={0.3}
            scale={4}
            blur={2.5}
            far={3}
          />

        </Suspense>

        <OrbitControls //orbitais da câmera, permite que o usuario observe o bjeto por varios angulos mas com maximo e minimo de distancia.
          enablePan={false}
          minDistance={2.3}
          maxDistance={7}
          target={[0, 0.8, 0]}
        />

      </Canvas>

      <span className="model-hint">
        Arraste para girar · Scroll para aproximar
      </span>

    </div>
  );
}

export default ModelPreview;
