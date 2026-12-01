import { $, toast } from '../shared/dom.js';
import { wedding } from '../data/wedding.js';
export function initLocation() {
  $('#copy').onclick = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext)
        await navigator.clipboard.writeText(wedding.venue);
      else {
        const t = document.createElement('textarea');
        t.value = wedding.venue;
        document.body.append(t);
        t.select();
        if (!document.execCommand('copy')) throw Error();
        t.remove();
      }
      toast('Address copied');
    } catch {
      toast('Wedding venue: ' + wedding.venue);
    }
  };
}
