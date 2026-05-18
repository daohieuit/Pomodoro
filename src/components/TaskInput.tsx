interface TaskInputProps {
  task: string;
  setTask: (task: string) => void;
}

export function TaskInput({ task, setTask }: TaskInputProps) {
  return (
    <div className="absolute bottom-6 lg:bottom-8 w-full max-w-md px-8 opacity-70 focus-within:opacity-100 transition-opacity duration-300">
      <input 
        type="text"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder="What are you working on?"
        className="w-full bg-transparent border-b border-[#444646] py-2 text-center text-sm focus:outline-none focus:border-[#c6c6c6] placeholder:text-[#cfc4c5]/60 transition-colors"
      />
    </div>
  );
}
