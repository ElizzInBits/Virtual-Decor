//carregar, adaptar, preparar e renderizar os modelos tridimensionais GLB dentro do sistema

import { useMemo } from "react";
import {
  Box3,
  Vector3, // armazenar as dimenções e o centro do modelo
  Color,
  MeshStandardMaterial, //simula como as diferentes superficies de materiais interagem com a luz
  SRGBColorSpace,
} from "three";
import { useGLTF } from "@react-three/drei";

/* Tive que colocar esse Plugin para a extensão KHR_materials_pbrSpecularGlossiness,
 *em modelos mais antigos, utilizam essa extensão para descrever seus materiais,
 *porém ela foi removida do GLTFLoader em versões recentes do Three.js.
 * Converte materiais specular-glossiness para o padrão
 * metallic-roughness usado pelo MeshStandardMaterial os dois tem o mesmo objetivo, porém só o segundo funciona nessa versão. */
class PBRSpecularGlossinessExtension {
  constructor(parser) {
    this.parser = parser;
    this.name = "KHR_materials_pbrSpecularGlossiness";
  }

  getMaterialType() {
    return MeshStandardMaterial;
  }

  //acessa os parametros e adapta ao formato que é compreendido pelo MeshStandardMaterial
  extendMaterialParams(materialIndex, materialParams) {
    const parser = this.parser;
    const materialDef = parser.json.materials[materialIndex];
    const extension = materialDef.extensions?.[this.name]; // aqui procura a extensão antiga

    if (!extension) {
      return Promise.resolve();
    } 

    const pending = []; //armazena operações assícronas

    // Textura difusa, para o mapa de cor base do Three.js
    if (extension.diffuseTexture !== undefined) {
      pending.push(
        parser.assignTexture(
          materialParams,
          "map",
          extension.diffuseTexture,
          SRGBColorSpace
        )
      );
    }

    // Fator difuso, cor base
    if (Array.isArray(extension.diffuseFactor)) {
      materialParams.color = new Color().fromArray( // Cria um objeto Color do Three.js e atribui os três primeiros valores do array aos canais RGB
        extension.diffuseFactor
      );
    }

    // Glossiness, roughness (relação inversa), não-metálico
    materialParams.roughness = 1 - (extension.glossinessFactor ?? 1);
    materialParams.metalness = 0;

    return Promise.all(pending); //finalização das operações assícronas
  }
}

// Callback estável para evitar registro duplicado no loader.
const createExtension = (parser) =>
  new PBRSpecularGlossinessExtension(parser);

const registerExtension = (loader) => { //registra o plugin
  loader.register(createExtension);
};

function Model3D({ src, color = null }) {     // Com color = null, a malha conserva as cores e texturas originais do GLB.
  const { scene } = useGLTF(
    src,
    undefined,
    undefined,
    registerExtension
  );

  // Cada instância tem sua própria hierarquia de objetos. Os materiais do GLB
  // continuam compartilhados com a cena que o useGLTF mantém em cache.
  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if (!child.isMesh) return;

      child.castShadow = true; //projeta sombra sobre outras superficies
      child.receiveShadow = true;// receba sombra projetada por outros elementos

  
      // Ao personalizar a peça no editor, clonamos os materiais para que a cor
      // escolhida afete apenas esta instância do móvel.
      if (color && child.material) {
        const applyColor = (material) => {
          const materialClone = material.clone();

          if (materialClone.color) {
            // A cor base é multiplicada pelas cores da textura, quando ela existe.
            materialClone.color.set(color);
          }

          return materialClone;
        };

        child.material = Array.isArray(child.material)
          ? child.material.map(applyColor)
          : applyColor(child.material);
      }
    });

    //Normalização da escala do modelo, já que os arquvos podem ser exportados com diferentes tamnhos 
    const box = new Box3().setFromObject(clone);

    //vetores de tamanho e centro inicialmente zerados e vaó receber o cauculo que o BOX faz
    const size = new Vector3();
    const center = new Vector3();

    box.getSize(size);
    box.getCenter(center);

    const largestAxis = Math.max(
      size.x,
      size.y,
      size.z
    );

    const factor =
      largestAxis > 0 ? 2 / largestAxis : 1; //Essa linha calcula o fator necessário para que a maior dimensão do modelo passe a medir duas unidades

    clone.scale.multiplyScalar(factor);

    clone.position.set(
      -center.x * factor,
      -box.min.y * factor,
      -center.z * factor
    );

    return clone;

  }, [scene, color]);

  return <primitive object={model} />;
}

export default Model3D;
