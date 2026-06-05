import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, User, Key, Eye, EyeOff, Building2 } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { cn } from '@/lib/utils'

export default function Login() {
  const navigate = useNavigate()
  const login = useStore((state) => state.login)

  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<'resident' | 'building_leader' | 'property_manager'>('resident')
  const [verifyCode, setVerifyCode] = useState('')
  const [showCode, setShowCode] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const roleOptions = [
    { value: 'resident', label: '住户' },
    { value: 'building_leader', label: '楼栋长' },
    { value: 'property_manager', label: '物业经理' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')

    const success = await login(phone, role)
    setIsSubmitting(false)
    if (success) {
      navigate('/')
    } else {
      setErrorMsg('登录失败，请检查账号信息')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-accent p-4">
      <div className="w-full max-w-5xl">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fade-in">
          <div className="md:w-1/2 p-8 md:p-12 bg-gradient-to-br from-primary/5 to-accent/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/10 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                  <Building2 className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">智慧社区</h1>
                  <p className="text-sm text-gray-500">Smart Community</p>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <img
                    src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20residential%20building%20complex%20community%20with%20green%20trees%20and%20blue%20sky%20illustration%20style&image_size=square_hd"
                    alt="社区场景"
                    className="w-64 h-64 object-cover rounded-2xl shadow-lg mx-auto mb-6 hover:scale-105 transition-transform duration-500"
                  />
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    欢迎来到智慧社区
                  </h2>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    一站式社区服务平台，让生活更便捷、更智能
                  </p>
                </div>
              </div>

              <div className="mt-8 p-4 bg-white/60 backdrop-blur rounded-xl border border-white/50">
                <p className="text-xs text-gray-500 mb-2 font-medium">演示账号：</p>
                <div className="space-y-1 text-xs text-gray-600">
                  <p>• 物业经理：13800000001</p>
                  <p>• 楼栋长：13800000002</p>
                  <p>• 住户：13800000003</p>
                </div>
              </div>
            </div>
          </div>

          <div className="md:w-1/2 p-8 md:p-12">
            <div className="max-w-sm mx-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">登录账号</h2>
              <p className="text-gray-500 mb-8">请输入您的账号信息进行登录</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    手机号码
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="请输入手机号码"
                      className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    角色选择
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as typeof role)}
                      className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none appearance-none bg-white cursor-pointer"
                    >
                      {roleOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    验证码
                  </label>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showCode ? 'text' : 'password'}
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value)}
                      placeholder="请输入验证码"
                      className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode(!showCode)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showCode ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    'w-full py-3 px-4 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200',
                    isSubmitting && 'opacity-70 cursor-not-allowed'
                  )}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      登录中...
                    </span>
                  ) : (
                    '登 录'
                  )}
                </button>
                {errorMsg && (
                  <p className="text-sm text-red-500 text-center">{errorMsg}</p>
                )}
              </form>

              <p className="text-center text-sm text-gray-400 mt-8">
                登录即表示您同意《用户服务协议》和《隐私政策》
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}
