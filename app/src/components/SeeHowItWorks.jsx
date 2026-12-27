import FriendsOfTen from './FriendsOfTen.jsx';
import SumBlocks from './SumBlocks.jsx';

export default function SeeHowItWorks({ see, onMode, talk, celebrate }) {
  const friends = see.mode === 'friends';
  return (
    <div className="see" id="see">
      <h2>See how it works</h2>
      <div className="modes" role="group" aria-label="Choose what to see">
        <button type="button" id="mFriends" aria-pressed={friends} onClick={() => onMode('friends')}>Friends of 10</button>
        <button type="button" id="mSum" aria-pressed={!friends} onClick={() => onMode('sum')}>Show a sum</button>
      </div>
      {/* A new key starts a fresh lesson whenever an example is picked */}
      {friends ? <FriendsOfTen talk={talk} celebrate={celebrate} /> : <SumBlocks key={see.key} first={see.sum} />}
    </div>
  );
}
