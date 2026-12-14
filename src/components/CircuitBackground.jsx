import backgroundImage from "../assets/circuit-background.webp";

export default function CircuitBackground() {
  return (
    <div className="circuit-background" aria-hidden="true">
      <img src={backgroundImage} alt="" />
    </div>
  );
}
