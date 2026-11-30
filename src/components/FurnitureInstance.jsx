//Hook do React que permite manter uma referência direta a um objeto entre as renderizações do componente
import { useRef } from "react";
import { TransformControls } from "@react-three/drei";

import Model3D from "./Model3D";

function FurnitureInstance({
  item, //os dados do móvel, como tipo, posição, rotação e dimensões
  selected, //um booleano que indica se esse móvel está selecionado, normalmente para destacar visualmente.
  mode, //modeo atual do editor, mover, girar aumentar..
  onSelect, // callback quando o usuário  clica no objeto, para aviar o componente pai
  onUpdate,// callback chamado quando o móvel muda(gira, redimensiona, arrasra), para o pai atualizar o estado.
}) {
  const groupRef = useRef(null); // Valor null, pois o objeto ainda nçao foi montado na cena


  //função que pega o item 3D e guarda onde ele está, para onde está vidao e seu tamnho
  //E entrega as informalçes ai cimponente pai, junto com o indentificado do móvel.
  function saveTransform() {
    const object = groupRef.current; // com essa constante é possível acessar diretamente a posição, rotação e escala

   // Se o objeto não exitir, pode encerrar
    if (!object) return;

    onUpdate(item.instanceId, {
      position: object.position.toArray(),
      rotation: object.rotation.toArray().slice(0, 3),
      scale: object.scale.toArray(),  //determina o tamanho do objeto em cada eixo
    });
  }

  return (
    <>

      <group //qualquer transformação aplicada nele também afeta seus elementos filhos. Se movimentarmos o grupo, o sofá e o círculo verde serão movimentados juntos.
        ref={groupRef}
        position={item.position}
        rotation={item.rotation}
        scale={item.scale}
        onClick={(event) => { // identifica quando o usuário clica no item.
          event.stopPropagation(); 
          onSelect(item.instanceId);
        }}
      >
        <Model3D
          src={item.model}
          color={item.color}
        />
        
        {selected && (
          <mesh
            position={[0, 0.02, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.05, 1.1, 48]} />

            <meshBasicMaterial color="#477c58" />
          </mesh>
        )}
      </group>

      {selected && ( // Essa parte exibe os controles de edição (setas, arcos e cubos que o usuário arrasta) somente quando o móvel está selecionado.
        <TransformControls
          object={groupRef}
          mode={mode}
          size={0.8}
          translationSnap={0.1}
          rotationSnap={Math.PI / 12}
          scaleSnap={0.1}
          onMouseUp={saveTransform}
        />
      )}
    </>
  );
}

export default FurnitureInstance;
