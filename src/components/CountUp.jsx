import { useCountUp } from "../hooks";

export default function CountUp({ value, duration }) {
  return <>{useCountUp(value, duration)}</>;
}
