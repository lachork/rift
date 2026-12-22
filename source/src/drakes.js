/* ===== Dragons and Baron: what each one looks like, what it gives your team and when to go for it. Opens from the Live tab and from the search box ("dragon", "baron", "elder", "cloud"…).
   Numbers: League wiki (Dragon Slayer, Baron Nashor); Swiftplay's rules: Riot's "A Swifter Swiftplay". Checked for patch 26.24. Every bonus counts for the whole team ===== */
const DRAKES = (() => {
  const L = [["Infernal", "red", "#FF6A3D", "3% more attack damage and ability power.", "your hits set off small explosions."], ["Hextech", "electric blue", "#5AA8FF", "Faster attacks (5%) and abilities that come back sooner.", "your hits shock and slow up to three enemies."],
    ["Mountain", "brown", "#C79A6B", "5% more armor and magic resist.", "you get a shield after five seconds without being hit."], ["Ocean", "teal", "#2FD6C4", "Gives back some of your missing health every five seconds.", "hitting enemies heals you."],
    ["Chemtech", "green", "#8BE04E", "Shorter stuns and slows on you, stronger heals and shields.", "below half health you hit harder and take less."], ["Cloud", "white", "#E4EDF7", "You walk 5% faster outside fights, and slows bother you less.", "you move 15% faster, and much faster after your ultimate."]];
  const row = (n, look, c, what, soul) => `<li style="--dc:${c}"><i aria-hidden="true"></i><div><b>${n}</b> <small>${look}</small><p>${what}</p>${soul ? `<p class="dk-s"><span>Soul:</span> ${soul}</p>` : ""}</div></li>`;
  /* both: opened from the search box, outside a game, so it gives the times for both kinds of game */
  function html(both){ const s = swift();
    return `<div class="dk"><h3>When to take one</h3><ol class="dk-w">
      <li><b>Right after you win a fight, or their jungler dies or shows up on the far side.</b> They can't contest it, so it's almost free.</li>
      <li><b>Push your wave first, and ward the river a minute early.</b> They have to choose between their minions and you.</li>
      <li><b>Go together: jungler, bot lane, and mid if they can.</b> The jungler keeps Smite for the last hit, because the last hit takes it.</li>
      <li><b>Jungling? Clear your bottom-side camps in the minute before.</b> You get there healthy, with Smite ready, and you're already on the right side of the map.</li>
      <li><b>Skip it if you're low or outnumbered.</b> One dragon is a small bonus. Dying for it costs more.</li></ol>
      <h3>The two that win games</h3><ul class="dk-l big">
      ${row("Baron Nashor", "the purple giant, top side", "#B07CFF", `For three minutes everyone alive hits harder, goes back to base faster, and makes nearby minions much stronger. Use it to take towers, not to chase kills. Comes at ${both ? "20:00 and is lost if you die. In Swiftplay it comes at 12:00 and you keep it" : s ? "12:00, and in Swiftplay you keep it if you die" : "20:00, and you lose it if you die"}.`)}
      ${row("Elder Dragon", "the big old one, bottom side", "#F1DCA4", `For two and a half minutes your hits burn, and enemies under 20% health die at once. Always fight for it. Comes ${both ? "six minutes after a team gets its Dragon Soul, or at 15:00 in Swiftplay" : s ? "at 15:00" : "six minutes after a team gets its Dragon Soul"}. You lose it if you die.`)}</ul>
      <h3>The six dragons</h3><p class="note">The first comes at 5:00, the next five minutes after it dies. Each one is a bonus your team keeps all game. ${both ? "The first team to four gets the Soul (in Swiftplay only two come, and you need both)" : s ? "Swiftplay has two at most, and a team that takes both gets the Soul" : "The first team to four gets the Soul"}: a much bigger bonus that also lasts all game.</p>
      <ul class="dk-l">${L.map(x => row(...x)).join("")}</ul>
      <p class="note">On a champion that deals damage, Infernal and Hextech help you most. Cloud is the smallest bonus, so don't take a bad fight for it.</p></div>`; }
  return { html };
})();
