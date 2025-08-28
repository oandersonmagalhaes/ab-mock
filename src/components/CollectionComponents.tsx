import Link from 'next/link';
import {
  FiDownload,
  FiSettings,
  FiUsers,
  FiSearch,
  FiLock,
  FiArrowLeft,
  FiPlus,
} from 'react-icons/fi';
import { Mock, HTTP_METHODS, HttpMethod } from '@/types/mock';

const getMethodColor = (method: string): string =>
  HTTP_METHODS[method as HttpMethod] || 'bg-gray-600';

export const LoadingSkeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse space-y-3 ${className}`}>
    <div className="grid grid-cols-12 gap-4">
      <div className="h-9 bg-white/20 rounded-md col-span-9 py-2"></div>
      <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
      <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
      <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
    </div>
  </div>
);

export const UnauthorizedView = () => (
  <div className="flex flex-col items-center justify-center w-full mt-10">
    <FiLock className="text-2xl text-zinc-400 w-[150px] h-20 py-2" />
    <p className="text-zinc-400 cursor-default">Unauthorized access</p>
    <Link href="/" className="text-emerald-400 hover:underline mt-2">
      <span className="flex items-center">
        <FiArrowLeft /> Back to collections
      </span>
    </Link>
  </div>
);

export const HeaderActions = ({ collectionId }: { collectionId: string }) => (
  <div className="flex flex-row gap-4">
    <ActionButton icon={FiUsers} title="Collaboration" />
    <Link
      href={`/api/admin/collections/${collectionId}/swagger.json`}
      className="bg-zinc-100/10 rounded-md p-1"
      target="_blank"
    >
      <FiDownload
        title="Download"
        className="text-2xl text-zinc-400 hover:text-zinc-300 w-[50px] h-7 py-2 cursor-pointer"
      />
    </Link>
    <ActionButton icon={FiSettings} title="Settings" />
  </div>
);

const ActionButton = ({ icon: Icon, title }: { icon: any; title: string }) => (
  <div className="bg-zinc-100/10 rounded-md p-1">
    <Icon
      title={title}
      className="text-2xl text-zinc-400 hover:text-zinc-300 w-[50px] h-7 py-2 cursor-pointer"
    />
  </div>
);

export const SearchInput = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <div className="relative mb-4">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <FiSearch className="h-5 w-5 text-zinc-400" />
    </div>
    <input
      type="text"
      placeholder="Search by path..."
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full pl-10 pr-3 py-2 border border-zinc-700 rounded-md bg-zinc-800/50 text-white placeholder-zinc-400 focus:outline-none focus:outline-emerald-700"
    />
  </div>
);

export const AddMockButton = ({
  onAdd,
  isLoading,
}: {
  onAdd: () => void;
  isLoading: boolean;
}) => (
  <button
    className="w-full text-left border border-zinc-700 rounded px-3 py-2 hover:border-zinc-500 bg-zinc-800/50"
    onClick={onAdd}
    disabled={isLoading}
  >
    <div className="flex items-center gap-3">
      <div className="rounded-full bg-emerald-400/10 border border-emerald-400/30 p-1 flex items-center justify-center">
        <FiPlus className="h-5 w-5 text-emerald-400 flex-shrink-0" />
      </div>
      <div>
        <div className="text-sm opacity-75">
          Click here to add a new request
        </div>
        <div className="font-mono truncate">NEW MOCK</div>
      </div>
    </div>
  </button>
);

export const MockListItem = ({
  mock,
  isSelected,
  onSelect,
}: {
  mock: Mock;
  isSelected: boolean;
  onSelect: () => void;
}) => (
  <button
    key={mock.id}
    onClick={onSelect}
    className={`w-full text-left border rounded px-3 py-2 ${
      isSelected
        ? 'border-emerald-500 hover:border-emerald-300'
        : 'border-zinc-700 hover:border-zinc-500'
    }`}
  >
    <div className="text-sm opacity-75 mb-1">
      <span
        className={`px-2 py-1 text-xs font-mono rounded text-white ${getMethodColor(mock.method)}`}
      >
        {mock.method}
      </span>
    </div>
    <div className="font-mono truncate">{mock.path}</div>
  </button>
);

export const SidebarLoadingSkeleton = () => (
  <div className="animate-pulse space-y-3 mb-3">
    <div className="grid grid-cols-12 gap-4">
      <div className="h-10 bg-white/20 rounded-md col-span-12 py-2"></div>
      <div className="h-14 bg-white/20 rounded-md col-span-12 py-2"></div>
      <hr className="border-zinc-700 col-span-12" />
      <div className="h-14 bg-white/20 rounded-md col-span-12"></div>
      <div className="h-14 bg-white/20 rounded-md col-span-12"></div>
    </div>
  </div>
);

export const EditorLoadingSkeleton = () => (
  <div className="animate-pulse space-y-3 mb-3">
    <div className="grid grid-cols-12 gap-4">
      <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
      <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
    </div>
    <div className="grid grid-cols-12 gap-4">
      <div className="h-10 bg-white/20 rounded-md col-span-3"></div>
    </div>
    <div className="grid grid-cols-12 gap-4">
      <div className="bg-white/20 rounded-md col-span-12 h-[300px]"></div>
    </div>
  </div>
);
