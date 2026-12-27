export default function Toolbar({ size, sound, showSound, big, onSize, onSound, onEnlarge }) {
  return (
    <div className="tools">
      <label>Text size
        <select id="size" aria-label="Text size" value={size} onChange={e => onSize(e.target.value)}>
          <option value="normal">Normal</option>
          <option value="large">Large</option>
          <option value="xl">Extra large</option>
        </select>
      </label>
      {showSound && <button id="sound" type="button" onClick={onSound}>Sound: {sound ? 'on' : 'off'}</button>}
      <button id="enlarge" type="button" onClick={onEnlarge}>{big ? 'Make smaller' : 'Enlarge'}</button>
    </div>
  );
}
