import React from 'react';
import './ConsentChecks.css';

type Legal = 'terminos' | 'datos' | 'cookies';

interface Props {
  aceptaTerminos: boolean;
  aceptaDatos: boolean;
  onChangeTerminos: (v: boolean) => void;
  onChangeDatos: (v: boolean) => void;
  onVerLegal: (tipo: Legal) => void;
  mostrarFaltantes?: boolean;
}

interface ItemProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  falta: boolean;
  prefijo?: string;
  texto: string;
  onAbrir: () => void;
}

const Item: React.FC<ItemProps> = ({ checked, onChange, falta, prefijo, texto, onAbrir }) => (
  <label className={`consent-item ${falta ? 'consent-falta' : ''}`}>
    <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
    <span className="consent-box" aria-hidden="true" />
    <span className="consent-text">
      {prefijo && `${prefijo} `}
      <button type="button" className="consent-link" onClick={onAbrir}>
        {texto}
      </button>
    </span>
  </label>
);

const ConsentChecks: React.FC<Props> = ({
  aceptaTerminos, aceptaDatos,
  onChangeTerminos, onChangeDatos,
  onVerLegal, mostrarFaltantes = false,
}) => (
  <div className="consent">
    <Item
      checked={aceptaTerminos}
      onChange={onChangeTerminos}
      falta={mostrarFaltantes && !aceptaTerminos}
      prefijo="Acepto los"
      texto="Términos y Condiciones"
      onAbrir={() => onVerLegal('terminos')}
    />
    <span className="consent-sep" aria-hidden="true">|</span>
    <Item
      checked={aceptaDatos}
      onChange={onChangeDatos}
      falta={mostrarFaltantes && !aceptaDatos}
      texto="Política de Privacidad"
      onAbrir={() => onVerLegal('datos')}
    />
    <button
      type="button"
      className="consent-info"
      aria-label="Más información sobre privacidad"
      onClick={() => onVerLegal('datos')}
    >
      i
    </button>
  </div>
);

export default ConsentChecks;