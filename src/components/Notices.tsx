/* Short messages at the bottom of the screen: "Copied", and the notice that a new version of the site is ready. */
import { useEffect, useState } from 'react';
import { Button, IconButton } from './ui/Button';
import { Icon } from './ui/Icon';

export const notify = (text: string) => dispatchEvent(new CustomEvent('devpulse:notice', { detail: text }));

export function Notices() {
  const [text, setText] = useState('');
  const [update, setUpdate] = useState(false);
  useEffect(() => {
    let timer = 0;
    const show = (event: Event) => { setText((event as CustomEvent<string>).detail); clearTimeout(timer); timer = window.setTimeout(() => setText(''), 2600); };
    const ready = () => setUpdate(true);
    addEventListener('devpulse:notice', show);
    addEventListener('devpulse:update', ready);
    return () => { clearTimeout(timer); removeEventListener('devpulse:notice', show); removeEventListener('devpulse:update', ready); };
  }, []);
  return (
    <div className="notices" role="status">
      {text && <p className="notice"><Icon name="check" size={18} />{text}</p>}
      {update && <div className="notice"><span>A new version of DevPulse is ready.</span><Button size={32} icon="refresh" onClick={() => location.reload()}>Reload</Button><IconButton size={32} icon="x" label="Close" tip={false} onClick={() => setUpdate(false)} /></div>}
    </div>
  );
}
